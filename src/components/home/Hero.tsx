"use client";

import Link from "next/link";
import { TEAMS } from "@/config/candidates";
import { SITE } from "@/config/site";
import { fmtCompact, fmtNum, fmtUsd } from "@/lib/format";
import { useMarket } from "@/lib/market-context";
import { splitDuration, useNow } from "@/lib/useNow";
import BuyButton from "../BuyButton";
import { IconArrow, IconChart, IconFlame, IconFootball } from "../icons";
import { GameDetails, StadiumBanner } from "../StadiumBanner";
import { Wrap } from "../ui";
import Scoreboard from "./Scoreboard";

export default function Hero() {
  return (
    <section className="coast bg-ink">
      <StadiumBanner />
      <Wrap className="relative pb-6 pt-5 sm:pb-10">
        <div className="grid items-center gap-7 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <GameDetails />
            <h1 className="mt-4 font-display text-[clamp(30px,9.4vw,76px)] uppercase leading-[1.04] lg:text-[clamp(76px,6.4vw,92px)]">
              The season,{" "}
              <span className="sunset-type inline-block">on-chain.</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-chalk/80 sm:text-base">
              Follow {TEAMS.length} team coins on the road to {SITE.gameName}. Trading fees from every team help buy and burn ${SITE.ticker}.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:mt-6 lg:justify-start">
              <BuyButton size="lg" />
              <Link
                href="/teams/"
                className="flex min-h-10 items-center gap-2 font-narrow text-base font-bold uppercase tracking-[0.1em] text-surf transition hover:text-chalk"
              >
                Explore teams <IconArrow className="text-xl" />
              </Link>
            </div>
          </div>
          <Scoreboard />
        </div>
        <SeasonStats />
      </Wrap>
    </section>
  );
}

function SeasonStats() {
  const { markets, stats, mints, loaded, statsFailed, marketsFailed } = useMarket();
  const now = useNow();
  const caps = Object.values(markets).map((m) => m.marketCap);
  const days = now === null ? null : splitDuration(Date.parse(SITE.gameDay) - now).days;
  const burned = !loaded ? null : stats ? (
    <>
      <span className="sm:hidden">{fmtCompact(stats.totalBurned)}</span>
      <span className="hidden sm:inline">{fmtNum(stats.totalBurned)}</span>
    </>
  ) : statsFailed && mints.any ? "—" : "At launch";
  const cap = !loaded ? null : caps.length ? fmtUsd(caps.reduce((a, b) => a + b, 0)) : marketsFailed ? "—" : "Pre-launch";

  return (
    <dl className="mt-7 grid grid-cols-3 divide-x divide-chalk/15 border-t border-chalk/15 pt-6 sm:mt-10 sm:pt-8">
      {[
        { Icon: IconFlame, color: "text-sun", label: `$${SITE.ticker} burned`, value: burned },
        { Icon: IconChart, color: "text-surf", label: "Ecosystem market cap", value: cap },
        { Icon: IconFootball, color: "text-amber", label: "Days to kickoff", value: days },
      ].map(({ Icon, color, label, value }) => (
        <div className="flex flex-col items-center justify-center gap-x-5 px-1 text-center md:grid md:grid-cols-[auto_auto] md:text-left" key={label}>
          <dt className="contents">
            <Icon className={`text-2xl md:row-span-2 md:text-[38px] ${color}`} />
            <span className="mt-2 flex min-h-7 items-center font-narrow text-xs font-bold uppercase leading-[1.15] tracking-[0.1em] text-chalk/75 sm:text-sm md:mt-0 md:min-h-0 md:tracking-[0.18em]">{label}</span>
          </dt>
          <dd className="mt-1 font-display text-[clamp(18px,4.7vw,36px)] uppercase leading-tight tabular-nums">
            {value ?? <span className="skeleton inline-block w-16 rounded align-middle sm:w-32">...</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
