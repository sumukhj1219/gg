import { slabTopPath } from "../canvas-utils";
import type { ScenePainter } from "../types";

/** Warm key light from the top-left plus an inset edge vignette. */
export const lightingPainter: ScenePainter = {
  paint(ctx, { geometry: g }) {
    const { x, y, width, height, radius } = g.slab;
    const top = slabTopPath(g);
    ctx.clip(top);

    const key = ctx.createLinearGradient(x, y, x + width * 0.35, y + height * 2.2);
    key.addColorStop(0, "rgba(255, 238, 200, 0.12)");
    key.addColorStop(0.5, "rgba(0, 0, 0, 0)");
    key.addColorStop(1, "rgba(0, 0, 0, 0.2)");
    ctx.fillStyle = key;
    ctx.fill(top);

    // Inset shadow: stroke outside the clip so only the blur falls inside.
    const pad = 10;
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 16;
    ctx.lineWidth = pad * 2;
    ctx.strokeStyle = "#000";
    ctx.beginPath();
    ctx.roundRect(x - pad, y - pad, width + pad * 2, height + pad * 2, radius + pad);
    ctx.stroke();

    ctx.shadowColor = "transparent";
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 236, 200, 0.07)";
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, width - 1, height - 1, radius);
    ctx.stroke();
  },
};
