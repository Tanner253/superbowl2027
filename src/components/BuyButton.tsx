"use client";

import { SITE, pumpUrl } from "@/config/site";
import { useMarket } from "@/lib/market-context";
import { IconArrow } from "./icons";

const SIZES = {
  sm: "rounded-md px-4 py-2.5 text-[14px]",
  lg: "rounded-md px-5 py-3.5 text-base sm:text-lg",
  hero: "rounded-md px-4 py-4 text-base min-[360px]:text-lg sm:px-7 sm:text-xl",
};

export default function BuyButton({
  mint: mintProp,
  ticker = SITE.ticker,
  size = "lg",
  className = "",
}: {
  mint?: string;
  ticker?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { mints } = useMarket();
  const mint = mintProp ?? mints.main;
  const base = `inline-flex items-center justify-center gap-2 text-center font-narrow font-bold uppercase leading-tight tracking-[0.06em] ${SIZES[size]} ${className}`;
  if (!mint) {
    if (size === "sm")
      return <span className={`${base} cursor-default whitespace-nowrap border border-chalk/20 bg-night-3 text-chalk/70`}>${ticker} · Soon</span>;
    return (
      <span className="inline-flex flex-col items-center rounded-md border border-dashed border-chalk/40 bg-ink/70 px-6 py-3 text-center">
        <span className="font-narrow text-xs font-bold uppercase tracking-[0.3em] text-amber">Launching soon</span>
        <span className="font-narrow text-lg font-bold uppercase tracking-[0.14em] text-chalk sm:text-xl">${ticker} on pump.fun</span>
      </span>
    );
  }
  return (
    <a
      href={pumpUrl(mint)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} sunset-button`}
    >
      Buy ${ticker}{size !== "sm" && " on pump.fun"} <IconArrow className="shrink-0 -rotate-45 text-[1.15em]" />
    </a>
  );
}
