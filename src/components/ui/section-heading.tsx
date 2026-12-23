export function SectionHeading({
  kicker,
  title,
  action,
}: {
  kicker?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink pb-2">
      <div>
        {kicker ? <p className="label-mono mb-1">{kicker}</p> : null}
        <h2 className="font-display text-2xl font-bold leading-none">{title}</h2>
      </div>
      {action}
    </div>
  );
}
