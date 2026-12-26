import { address, getAddressDecoder, getAddressEncoder, getProgramDerivedAddress } from "@solana/addresses";

// Server only (used by /api/stats). Reads each coin's pump.fun bonding curve: which coin it is
// paired to, and its price in that coin. The site prices a player coin from this when no price feed lists it.

export type Curve = {
  // The coin it trades against (a player coin's team coin, a team coin's $SUPERBOWL).
  quoteMint: string;
  // Price in that coin; 0 once the coin has graduated, when it no longer trades on the curve.
  price: number;
};

const PUMP_PROGRAM = address("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
// First 8 bytes of every bonding curve account.
const CURVE_TAG = "17b7f83760d8ac60";
// Most accounts one getMultipleAccounts call returns.
const MAX_ACCOUNTS = 100;

const curveAddress = async (mint: string) =>
  (await getProgramDerivedAddress({ programAddress: PUMP_PROGRAM, seeds: ["bonding-curve", getAddressEncoder().encode(address(mint))] }))[0];

// Layout: tag (8 bytes), virtual token reserves (u64), virtual quote reserves (u64), 24 bytes of
// other reserves, complete (1 byte), creator (32), two flags, quote mint (32). null if it isn't one.
export function decodeCurve(data: Buffer): Curve | null {
  if (data.length < 115 || data.toString("hex", 0, 8) !== CURVE_TAG) return null;
  const tokens = Number(data.readBigUInt64LE(8));
  const quote = Number(data.readBigUInt64LE(16));
  const live = data[48] === 0 && tokens > 0;
  // Both sides are pump.fun coins with 6 decimals, so the ratio needs no scaling.
  return { quoteMint: getAddressDecoder().decode(data.subarray(83, 115)), price: live ? quote / tokens : 0 };
}

// Curves of the coins paired to another of these coins, keyed by mint. {} if the chain can't be read.
export async function readCurves(rpc: string, mints: string[]): Promise<Record<string, Curve>> {
  const out: Record<string, Curve> = {};
  try {
    const list = mints.slice(0, MAX_ACCOUNTS);
    if (!list.length) return out;
    const known = new Set(list);
    const res = await fetch(rpc, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getMultipleAccounts",
        params: [await Promise.all(list.map(curveAddress)), { encoding: "base64" }],
      }),
      signal: AbortSignal.timeout(4_000),
      cache: "no-store",
    });
    const accounts: ({ data?: [string, string] } | null)[] = (await res.json())?.result?.value ?? [];
    list.forEach((mint, i) => {
      const raw = accounts[i]?.data?.[0];
      const curve = raw ? decodeCurve(Buffer.from(raw, "base64")) : null;
      if (curve && known.has(curve.quoteMint)) out[mint] = curve;
    });
    return out;
  } catch {
    return {};
  }
}
