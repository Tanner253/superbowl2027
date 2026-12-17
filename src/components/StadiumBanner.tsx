import Image from "next/image";
import { SITE } from "@/config/site";
import { fmtDate } from "@/lib/format";
import { IconCalendar, IconPin } from "./icons";

export function StadiumBanner({ welcome = false }: { welcome?: boolean }) {
  return (
    <div className={`stadium-banner${welcome ? " stadium-welcome" : ""}`}>
      <Image
        src="/brand/lxi-stadium.png"
        width={1280}
        height={427}
        alt={`${SITE.name} · ${SITE.gameName} at SoFi Stadium at sunset`}
        className="h-full w-full object-cover"
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}

export function GameDetails() {
  const date = SITE.gameDay.slice(0, 10);
  return (
    <div className="game-details flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-narrow text-xs font-bold uppercase tracking-[0.06em] text-chalk/90 min-[360px]:gap-x-3 min-[360px]:tracking-[0.12em] sm:gap-x-5 sm:text-sm sm:tracking-[0.18em]">
      <span className="inline-flex items-center gap-2">
        <IconCalendar className="text-base text-sun" />
        <time dateTime={date}>{fmtDate(date, true)}</time>
      </span>
      <span aria-hidden="true" className="h-3.5 w-px rotate-[18deg] bg-chalk/40" />
      <span className="inline-flex items-center gap-1.5">
        <IconPin className="text-base text-surf" />
        {SITE.venue}
      </span>
    </div>
  );
}
