import { createGeometry } from "@/lib/garden/geometry";
import { GardenStage } from "./garden-stage";

export function GardenSkeleton() {
  const g = createGeometry(53);
  return (
    <section className="flex w-full flex-col items-center" aria-busy="true">
      <GardenStage width={g.canvas.width}>
        <div className="relative" style={{ aspectRatio: `${g.canvas.width} / ${g.canvas.height}` }}>
          <div
            className="absolute animate-pulse bg-secondary"
            style={{
              left: `${(g.slab.x / g.canvas.width) * 100}%`,
              top: `${(g.slab.y / g.canvas.height) * 100}%`,
              width: `${(g.slab.width / g.canvas.width) * 100}%`,
              height: `${(g.slab.height / g.canvas.height) * 100}%`,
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
