"use client";

import { useMemo, useRef } from "react";
import { CritterLayer } from "@/components/garden/critter-layer";
import { GardenCanvas } from "@/components/garden/garden-canvas";
import { GardenStage } from "@/components/garden/garden-stage";
import { composeScene } from "@/lib/garden/compose-scene";
import { composeTextCalendar } from "@/lib/garden/compose-text-calendar";

export function NotFoundGarden() {
  const scene = useMemo(() => composeScene(composeTextCalendar("404")), []);
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <section className="relative flex w-full flex-col items-center" aria-label="A garden bed with 404 grown in flowers">
      <GardenStage>
        <div ref={anchorRef} className="relative">
          {/* No calendar passed: the fake days shouldn't show contribution tooltips. */}
          <GardenCanvas scene={scene} pending={false} />
        </div>
      </GardenStage>
      <CritterLayer scene={scene} pending={false} anchorRef={anchorRef} />
    </section>
  );
}
