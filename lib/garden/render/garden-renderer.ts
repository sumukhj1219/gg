import type { GardenScene } from "../types";
import type { Ctx, ScenePainter } from "./types";

/** Runs scene painters in order, isolating each one's canvas state. */
export class GardenRenderer {
  constructor(private readonly painters: readonly ScenePainter[]) {}

  render(ctx: Ctx, scene: GardenScene) {
    const { width, height } = scene.geometry.canvas;
    ctx.clearRect(0, 0, width, height);
    for (const painter of this.painters) {
      ctx.save();
      painter.paint(ctx, scene);
      ctx.restore();
    }
  }
}
