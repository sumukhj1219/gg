"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Centers the garden at full size. On narrow screens it scrolls
 * horizontally (starting from the middle) instead of scaling down.
 */
export function GardenStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  return (
    <div ref={ref} className="w-full overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
      <div className="mx-auto w-max px-4">{children}</div>
    </div>
  );
}
