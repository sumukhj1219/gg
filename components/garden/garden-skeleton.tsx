import { createGeometry } from "@/lib/garden/geometry";
import { GardenStage } from "./garden-stage";

/** Same footprint as a real garden, so nothing shifts when it loads. */
export function GardenSkeleton() {
  const g = createGeometry(53);
  return (
    <section className="flex w-full flex-col items-center" aria-busy="true">
      <GardenStage>
        <div className="relative" style={{ width: g.canvas.width, height: g.canvas.height }}>
          <div
            className="absolute animate-pulse bg-secondary"
            style={{
              left: g.slab.x,
              top: g.slab.y,
              width: g.slab.width,
              height: g.slab.height,
              borderRadius: g.slab.radius,
              filter: `blur(${g.feather / 2}px)`,
            }}
          />
        </div>
      </GardenStage>
      <div className="h-11 w-40 animate-pulse rounded-lg bg-secondary" />
    </section>
  );
}
