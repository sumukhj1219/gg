"use client";

import { useMemo, useRef } from "react";
import { composeBareScene, composeScene } from "@/lib/garden/compose-scene";
import type { GardenResult } from "@/lib/garden/garden-result";
import { CritterLayer } from "./critter-layer";
import { GardenCanvas } from "./garden-canvas";
import { GardenCaption } from "./garden-caption";
import { GardenStage } from "./garden-stage";
import { useGardenTransition } from "./garden-transition";
import { SoilMessage } from "./soil-message";

const messages: Record<Exclude<GardenResult["status"], "ok">, (username: string) => { title: string; detail?: string }> = {
  "not-found": (username) => ({ title: "Nothing grows here", detail: `@${username} doesn't exist on GitHub` }),
  invalid: () => ({ title: "Nothing grows here", detail: "That isn't a valid GitHub username" }),
  error: () => ({ title: "The soil is resting", detail: "Couldn't reach GitHub. Try again shortly." }),
};

/**
 * Shows the server-rendered garden, then whatever the user loads next.
 * Missing gardens keep the same canvas with bare soil, so the old plants
 * sink away and the message is written on the ground.
 */
export function GardenExplorer({ initial }: { initial: GardenResult }) {
  const { result: loaded, isPending: pending, loadId } = useGardenTransition();
  const result = loaded ?? initial;
  const calendar = result.status === "ok" ? result.calendar : undefined;

  const scene = useMemo(
    () => (calendar ? composeScene(calendar) : composeBareScene(result.username)),
    [calendar, result.username],
  );
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <section className="relative flex w-full flex-col items-center">
      <GardenStage>
        <div ref={anchorRef} className="relative">
          <GardenCanvas scene={scene} calendar={calendar} pending={pending} />
          {result.status !== "ok" && <SoilMessage {...messages[result.status](result.username)} pending={pending} />}
        </div>
      </GardenStage>
      {calendar && <GardenCaption key={loadId} username={calendar.username} total={calendar.total} pending={pending} />}
      <CritterLayer scene={scene} pending={pending} anchorRef={anchorRef} />
    </section>
  );
}
