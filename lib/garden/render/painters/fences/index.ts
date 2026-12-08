import type { GardenScene } from "../../../types";
import type { Ctx, ScenePainter } from "../../types";
import { picketFencePainter } from "./picket";
import { railFencePainter } from "./rail";
import { stoneFencePainter } from "./stone";
import type { FencePainter } from "./types";

export type { FencePainter } from "./types";

/** Draws every fence with the painter registered for its style. */
export class FenceLayerPainter implements ScenePainter {
  constructor(private readonly painters: readonly FencePainter[]) {}

  paint(ctx: Ctx, scene: GardenScene) {
    for (const painter of this.painters) {
      const fences = scene.fences.filter((f) => f.style === painter.style);
      if (!fences.length) continue;
      ctx.save();
      painter.paint(ctx, fences);
      ctx.restore();
    }
  }
}

/** Register new barricade styles here. */
export const defaultFencePainters: readonly FencePainter[] = [stoneFencePainter, railFencePainter, picketFencePainter];
