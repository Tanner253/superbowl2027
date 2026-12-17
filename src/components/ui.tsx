// Small shared building blocks for the stadium look. Use these instead of one-off styles.

// Page-width container used by every section.
export function Wrap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

// Pylon: the little orange marker at an end-zone corner. Parent must be `relative`.
export function Pylon({ color = "var(--color-amber)" }: { color?: string }) {
  return <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-3 w-3" style={{ background: color }} />;
}

// Pulsing "live" dot.
export function LiveDot({ color = "var(--color-red-hot)" }: { color?: string }) {
  return <span aria-hidden="true" className="inline-block h-2.5 w-2.5 animate-pulse-dot rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />;
}

// Narrow uppercase label used above numbers.
export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`font-narrow text-[11px] font-bold uppercase tracking-[0.28em] ${className}`}>{children}</div>;
}

// Keep the same dark surface behind live figures across the coin, team and player views.
const TONES = {
  led: "led-text",
  surf: "text-surf",
  night: "text-chalk",
  sun: "text-sun",
} as const;

export function StatBlock({
  label,
  value,
  sub,
  tone = "night",
  className = "",
  valueClass = "text-[clamp(28px,4vw,44px)]",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: keyof typeof TONES;
  className?: string;
  valueClass?: string;
}) {
  return (
    <div className={`panel min-w-0 rounded-lg p-3 sm:p-4 ${className}`}>
      <Label className="text-chalk/80">{label}</Label>
      <div className={`mt-1 font-display leading-tight tabular-nums ${TONES[tone]} ${valueClass}`}>{value}</div>
      {sub && <div className="mt-1 font-narrow text-sm font-bold uppercase tracking-[0.12em] opacity-90">{sub}</div>}
    </div>
  );
}

// Segmented control (Table | Cards, Past | Upcoming …).
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; l: React.ReactNode }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md border border-chalk/25 bg-ink/60 p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          aria-pressed={value === o.v}
          className={`rounded px-4 py-2 font-narrow text-xs font-bold uppercase tracking-[0.22em] transition sm:px-6 ${
            value === o.v ? "bg-amber text-ink shadow-glow-sm" : "text-chalk/75 hover:bg-chalk/10 hover:text-chalk"
          }`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}
