import { GardenStage } from "./garden-stage";
import { createGeometry } from "@/lib/garden/geometry";

/** Empty plot with a message, used for not-found and error states. */
export function GardenMessage({ title, children }: { title: string; children?: React.ReactNode }) {
  const g = createGeometry(53);
  return (
    <section className="flex w-full flex-col items-center gap-6" role="status">
      <GardenStage>
        <div
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-700 px-6 text-center"
          style={{ width: g.slab.width, height: g.slab.height + g.depth, margin: `${g.slab.y}px ${g.slab.x}px` }}
        >
          <p className="text-lg font-semibold text-stone-200">{title}</p>
          {children && <p className="max-w-md text-sm text-stone-400">{children}</p>}
        </div>
      </GardenStage>
    </section>
  );
}
