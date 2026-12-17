"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/config/site";
import Badge from "./Badge";
import BuyButton from "./BuyButton";
import { useGame } from "./game/GameProvider";
import { IconBallot, IconCoin, IconFlag, IconFootball, IconHome, IconJersey, IconUsers, SOCIAL_ICONS } from "./icons";

export const LINKS = [
  { href: "/", label: "Home", short: "Home", Icon: IconHome },
  { href: "/superbowl/", label: `$${SITE.ticker}`, short: `$${SITE.ticker}`, Icon: IconCoin },
  { href: "/teams/", label: "Teams", short: "Teams", Icon: IconUsers },
  { href: "/players/", label: "Players", short: "Players", Icon: IconJersey },
  { href: "/road/", label: "The Road", short: "Road", Icon: IconFlag },
  { href: "/fans/", label: "Fan Card", short: "Fans", Icon: IconBallot },
];

const norm = (p: string) => p.replace(/\/+$/, "") || "/";

// Opens the kick-return game. It floats over the page and stays open across navigation.
function PlayButton({ compact = false }: { compact?: boolean }) {
  const { view, toggle } = useGame();
  const open = view === "open";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={open}
      aria-label={compact ? "Play Kick Return" : undefined}
      className={`flex items-center gap-2 rounded-md border px-3 py-2 font-narrow text-[14px] font-bold uppercase tracking-[0.14em] transition ${
        open ? "border-surf bg-surf text-ink" : "border-surf/50 text-surf hover:bg-surf hover:text-ink"
      }`}
    >
      <IconFootball className="text-[18px]" />
      {!compact && <span>Kick Return</span>}
    </button>
  );
}

export default function Nav() {
  const path = norm(usePathname() ?? "/");
  const socials = SITE.socials.filter((s) => s.href);
  return (
    <>
      <header className="sticky top-0 z-40 h-[68px] border-b border-surf/20 bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1480px] items-center gap-2 px-4 sm:gap-4 sm:px-6 xl:px-9">
          <Link href="/" aria-label={`${SITE.name} home`} className="flex shrink-0 items-center gap-2.5">
            <Badge size={64} className="w-14 sm:w-16" />
            <span className="font-display text-[19px] uppercase leading-none tracking-[0.01em] sm:text-[23px]">
              Super Bowl <span className="sunset-type">2027</span>
            </span>
          </Link>
          <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-1 lg:flex">
            {LINKS.map((l) => {
              const active = path === norm(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full items-center whitespace-nowrap px-2 font-narrow text-[16px] font-bold uppercase tracking-[0.08em] transition xl:px-3 ${
                    active ? "text-amber" : "text-chalk/80 hover:text-chalk"
                  }`}
                >
                  {l.label}
                  {active && <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[3px] bg-linear-to-r from-amber to-sun" />}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            {socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.label];
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-xl text-chalk/80 hover:bg-chalk/10 hover:text-amber"
                >
                  {Icon ? <Icon /> : s.label}
                </a>
              );
            })}
            <div className="hidden sm:block">
              <PlayButton />
            </div>
            <div className="sm:hidden">
              <PlayButton compact />
            </div>
            <div className="hidden xl:block">
              <BuyButton size="sm" />
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Sections" className="sticky top-[68px] z-30 grid grid-cols-[1fr_1.35fr_repeat(4,1fr)] border-b border-surf/25 bg-ink/95 backdrop-blur-md lg:hidden">
        {LINKS.map((l) => {
          const active = path === norm(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 px-px font-narrow text-[11px] font-bold uppercase tracking-[0.02em] ${
                active ? "text-amber" : "text-chalk/70"
              }`}
            >
              <l.Icon className="text-[19px]" />
              <span className="max-w-full truncate">{l.short}</span>
              {active && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-[3px] bg-amber" />}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
