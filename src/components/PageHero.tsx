import { Wrap } from "./ui";

// Show the palms and sunset at the edge, leaving a quiet surface for stats and copy.
const SKIES = {
  night: "from-night-2 via-night to-ink",
  turf: "from-turf via-night to-ink",
  afc: "from-[#4f2c30] via-night to-ink",
} as const;

export default function PageHero({
  variant = "night",
  kicker,
  title,
  subtitle,
  children,
  aside,
  titleClass = "text-[clamp(44px,9vw,110px)]",
}: {
  variant?: keyof typeof SKIES;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  titleClass?: string;
}) {
  return (
    <section className={`relative overflow-hidden border-b border-surf/25 bg-linear-to-br ${SKIES[variant]}`}>
      <div aria-hidden="true" className="palm-sky absolute right-0 top-0 h-full" />
      <Wrap className="relative grid gap-8 py-10 sm:py-16 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="min-w-0">
          {kicker && <div className="eyebrow">{kicker}</div>}
          <h1 className={`flood-text mt-3 break-words font-display uppercase leading-none ${titleClass}`}>{title}</h1>
          {subtitle && <p className="mt-4 max-w-xl text-base leading-relaxed text-chalk/85 sm:text-lg">{subtitle}</p>}
          {children}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </Wrap>
    </section>
  );
}
