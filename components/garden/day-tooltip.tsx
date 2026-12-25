import type { CSSProperties } from "react";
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
      className="pointer-events-none absolute left-(--x) z-10 max-sm:left-[clamp(7.5rem,var(--x),calc(100%-7.5rem))] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-primary px-2.5 py-1.5 text-xs text-primary-foreground shadow-lg"
      style={{ "--x": `${x}px`, top: y - 12 } as CSSProperties}
    >
      <span className="font-semibold">{describe(day.count)}</span>
      <span className="opacity-70"> · {dateFormat.format(new Date(`${day.date}T00:00:00Z`))}</span>
    </div>
  );
}
