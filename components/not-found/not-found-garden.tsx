"use client";

import { useMemo, useRef } from "react";
import { CritterLayer } from "@/components/garden/critter-layer";
import { GardenCanvas } from "@/components/garden/garden-canvas";
import { GardenStage } from "@/components/garden/garden-stage";
import { useChristmas } from "@/lib/christmas/use-christmas";
import { composeScene } from "@/lib/garden/compose-scene";
import { composeTextCalendar } from "@/lib/garden/compose-text-calendar";

export function NotFoundGarden() {
  const christmas = useChristmas();
  const scene = useMemo(() => composeScene(composeTextCalendar("404"), christmas), [christmas]);
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <section className="relative flex w-full flex-col items-center" aria-label="A garden bed with 404 grown in flowers">
      <GardenStage width={scene.geometry.canvas.width}>
        <div ref={anchorRef} className="relative">
          {/* No calendar passed: the fake days shouldn't show contribution tooltips. */}
          <GardenCanvas scene={scene} pending={false} />
        </div>
      </GardenStage>
      <CritterLayer scene={scene} pending={false} anchorRef={anchorRef} />
    </section>
  );
}
