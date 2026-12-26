import { address, getAddressDecoder, getAddressEncoder, getProgramDerivedAddress } from "@solana/addresses";

// Server only (used by /api/stats). Reads each coin's pump.fun bonding curve (its PumpSwap pool once
// it has graduated): which coin it is paired to, and its price in that coin. The site prices the coins
// from this, because the price feeds lag for coins paired to another coin.

export type Curve = {
  // The coin it trades against (a player coin's team coin, a team coin's $SUPERBOWL).
  quoteMint: string;
  // Price in that coin; 0 if it couldn't be read (a graduated coin whose pool isn't there yet).
  price: number;
  // Tokens left after burns; 0 if it couldn't be read.
  supply: number;
};

const PUMP_PROGRAM = address("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
const PUMPSWAP_PROGRAM = address("pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA");
// First 8 bytes of every bonding curve / pool account.
const CURVE_TAG = "17b7f83760d8ac60";
const POOL_TAG = "f19a6d0411b16dbc";
// Most accounts one getMultipleAccounts call returns.
const MAX_ACCOUNTS = 100;

const bytes = (a: string) => getAddressEncoder().encode(address(a));
const addressAt = (data: Buffer, at: number) => getAddressDecoder().decode(data.subarray(at, at + 32));

const pumpAddress = async (seed: string, mint: string) =>
  (await getProgramDerivedAddress({ programAddress: PUMP_PROGRAM, seeds: [seed, bytes(mint)] }))[0];
const curveAddress = (mint: string) => pumpAddress("bonding-curve", mint);
// The pool pump.fun moves a coin to when it graduates (always number 0).
const poolAddress = async (mint: string, quoteMint: string) =>
  (
    await getProgramDerivedAddress({
      programAddress: PUMPSWAP_PROGRAM,
      seeds: ["pool", new Uint8Array(2), bytes(await pumpAddress("pool-authority", mint)), bytes(mint), bytes(quoteMint)],
    })
  )[0];

// Layout: tag (8 bytes), virtual token reserves (u64), virtual quote reserves (u64), 24 bytes of
// other reserves, complete (1 byte), creator (32), two flags, quote mint (32). null if it isn't one.
export function decodeCurve(data: Buffer): Omit<Curve, "supply"> | null {
  if (data.length < 115 || data.toString("hex", 0, 8) !== CURVE_TAG) return null;
  const tokens = Number(data.readBigUInt64LE(8));
  const quote = Number(data.readBigUInt64LE(16));
  const live = data[48] === 0 && tokens > 0;
  // Both sides are pump.fun coins with 6 decimals, so the ratio needs no scaling.
  return { quoteMint: addressAt(data, 83), price: live ? quote / tokens : 0 };
}

// Layout: tag (8 bytes), bump, index (2), creator, coin, quote and LP mints (32 each), the token
// accounts holding the pool's coins and quote (32 each), LP supply (8), coin creator (32), two flags,
// virtual quote reserves (i128, counted on top of the real ones). null if it isn't one.
export function decodePool(data: Buffer): { coins: string; quote: string; virtualQuote: number } | null {
  if (data.length < 261 || data.toString("hex", 0, 8) !== POOL_TAG) return null;
  return {
    coins: addressAt(data, 139),
    quote: addressAt(data, 171),
    virtualQuote: Number((data.readBigInt64LE(253) << BigInt(64)) + data.readBigUInt64LE(245)),
  };
}

const u64 = (data: Buffer | null, at: number) => (data && data.length >= at + 8 ? Number(data.readBigUInt64LE(at)) : 0);
// The amount in a token account, and the supply of a coin's mint (6 decimals).
const amountIn = (data: Buffer | null) => u64(data, 64);
const supplyOf = (data: Buffer | null) => u64(data, 36) / 1e6;

async function readAccounts(rpc: string, keys: string[], signal: AbortSignal): Promise<(Buffer | null)[]> {
  const out: (Buffer | null)[] = [];
  for (let i = 0; i < keys.length; i += MAX_ACCOUNTS) {
    const batch = keys.slice(i, i + MAX_ACCOUNTS);
    const res = await fetch(rpc, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getMultipleAccounts", params: [batch, { encoding: "base64" }] }),
      signal,
      cache: "no-store",
    });
    const accounts: ({ data?: [string, string] } | null)[] = (await res.json())?.result?.value ?? [];
    batch.forEach((_, j) => {
      const raw = accounts[j]?.data?.[0];
      out.push(raw ? Buffer.from(raw, "base64") : null);
    });
  }
  return out;
}

// Curves of the coins paired to another of these coins, keyed by mint. If the chain can't be read,
// whatever was read before that ({} if nothing).
export async function readCurves(rpc: string, mints: string[]): Promise<Record<string, Curve>> {
  const out: Record<string, Curve> = {};
  // Shared by all the reads below.
  const signal = AbortSignal.timeout(4_000);
  try {
    const known = new Set(mints);
    const read = await readAccounts(rpc, [...(await Promise.all(mints.map(curveAddress))), ...mints], signal);
    mints.forEach((mint, i) => {
      const data = read[i];
      const curve = data && decodeCurve(data);
      if (curve && known.has(curve.quoteMint)) out[mint] = { ...curve, supply: supplyOf(read[mints.length + i]) };
    });

    const graduated = Object.keys(out).filter((mint) => !out[mint].price);
    const poolData = await readAccounts(rpc, await Promise.all(graduated.map((mint) => poolAddress(mint, out[mint].quoteMint))), signal);
    const pools = graduated.flatMap((mint, i) => {
      const data = poolData[i];
      const pool = data && decodePool(data);
      return pool ? [{ mint, ...pool }] : [];
    });
    const held = await readAccounts(rpc, pools.flatMap((p) => [p.coins, p.quote]), signal);
    pools.forEach((p, i) => {
      const [coins, quote] = [amountIn(held[2 * i]), amountIn(held[2 * i + 1])];
      const price = coins > 0 && quote > 0 ? (quote + p.virtualQuote) / coins : 0;
      if (price > 0) out[p.mint] = { ...out[p.mint], price };
    });
  } catch {
    // Keep what was read so far.
  }
  return out;
}
