import type { ScenePainter } from "../types";

/** Soft key light from the top-left; the bed stays flat, no rims or depth. */
export const lightingPainter: ScenePainter = {
  paint(ctx, { geometry: g }) {
    const { width, height } = g.canvas;
    const key = ctx.createLinearGradient(0, 0, width * 0.3, height * 2.5);
    key.addColorStop(0, "rgba(255, 244, 214, 0.12)");
    key.addColorStop(0.5, "rgba(0, 0, 0, 0)");
    key.addColorStop(1, "rgba(0, 0, 0, 0.12)");
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, width, height);
  },
};
