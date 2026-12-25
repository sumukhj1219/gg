import type { ReactNode } from "react";

/** Centers the bed at its natural width, shrinking it to fit small screens. */
export function GardenStage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div className="mx-auto w-full" style={{ maxWidth: width }}>
      {children}
    </div>
  );
}
