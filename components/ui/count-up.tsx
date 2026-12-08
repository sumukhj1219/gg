"use client";

import { useEffect, useState } from "react";
import { easeOutCubic } from "@/lib/garden/animation/easing";
import { prefersReducedMotion } from "@/lib/garden/animation/timing";

interface Props {
  value: number;
  /** ms before counting starts; `null` waits (shows 0). */
  delay: number | null;
  duration: number;
  format?: (n: number) => string;
}

/** Counts from 0 up to `value` with an ease-out, in fixed-width digits. */
export function CountUp({ value, delay, duration, format = String }: Props) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (delay === null) return;
    let raf = 0;
    const start = performance.now() + delay;
    const instant = prefersReducedMotion();

    const tick = (now: number) => {
      const t = instant ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      setShown(Math.round(easeOutCubic(t) * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, delay, duration]);

  return (
    <span className="tabular-nums" aria-label={format(value)}>
      {format(shown)}
    </span>
  );
}
