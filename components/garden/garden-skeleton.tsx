import { createGeometry } from "@/lib/garden/geometry";
import { GardenStage } from "./garden-stage";

/** Same footprint as a real garden, so nothing shifts when it loads. */
export function GardenSkeleton() {
  const g = createGeometry(53);
  return (
    <section className="flex w-full flex-col items-center gap-6" aria-busy="true">
      <div className="h-11 w-64 animate-pulse rounded-lg bg-white/5" />
      <GardenStage>
        <div className="relative" style={{ width: g.canvas.width, height: g.canvas.height }}>
          <div
            className="absolute animate-pulse bg-[#3a2819]"
            style={{
              left: g.slab.x,
              top: g.slab.y,
              width: g.slab.width,
              height: g.slab.height + g.depth,
              borderRadius: g.slab.radius,
            }}
          />
        </div>
      </GardenStage>
      <p className="text-sm text-stone-500">Planting seeds…</p>
    </section>
  );
}
