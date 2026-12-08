import type { ContributionDay } from "@/lib/contributions/types";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function describe(count: number) {
  if (count === 0) return "No contributions";
  return `${count} contribution${count === 1 ? "" : "s"}`;
}

export function DayTooltip({ day, x, y }: { day: ContributionDay; x: number; y: number }) {
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-stone-950/90 px-2.5 py-1.5 text-xs text-stone-100 shadow-lg ring-1 ring-white/10 backdrop-blur"
      style={{ left: x, top: y - 12 }}
    >
      <span className="font-semibold">{describe(day.count)}</span>
      <span className="text-stone-400"> · {dateFormat.format(new Date(`${day.date}T00:00:00Z`))}</span>
    </div>
  );
}
