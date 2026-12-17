export default function SectionTitle({
  kicker,
  title,
  aside,
  id,
}: {
  kicker: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="eyebrow">{kicker}</div>
        <h2 id={id} className="flood-text mt-2 font-display text-[clamp(32px,5vw,62px)] uppercase leading-[0.95] tracking-[0.01em]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
