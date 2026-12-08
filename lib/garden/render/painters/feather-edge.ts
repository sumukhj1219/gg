import { createRandom, range } from "@/lib/random";
import { TAU } from "../canvas-utils";
import type { ScenePainter } from "../types";

/** Far enough to keep the mask's source shape outside the canvas. */
const OFFSCREEN = 100_000;

/**
 * Paints the alpha mask that fades the bed into the page: a blurred,
 * slightly irregular shape. The blur comes from a shadow, which works in
 * every browser (unlike `ctx.filter`). The compositor applies it last.
 */
export const featherEdgePainter: ScenePainter = {
  paint(ctx, { geometry: g, seed }) {
    const scale = ctx.getTransform().a;
    const m = ctx;

    // Draw the shape far to the left; only its blurred shadow lands on canvas.
    m.setTransform(scale, 0, 0, scale, -OFFSCREEN * scale, 0);
    m.shadowColor = "#000";
    m.shadowBlur = g.feather * scale;
    m.shadowOffsetX = OFFSCREEN * scale;
    m.fillStyle = "#000";

    const { x, y, width, height, radius } = g.slab;
    const inset = g.feather * 0.35;
    m.beginPath();
    m.roundRect(x + inset, y + inset, width - inset * 2, height - inset * 2, radius);

    // Organic lobes along the edge so the fade isn't a perfect rectangle.
    const rand = createRandom(seed ^ 0xfea7);
    const lobe = (cx: number, cy: number) => {
      const r = range(rand, 6, 16);
      m.moveTo(cx + r, cy);
      m.arc(cx, cy, r, 0, TAU);
    };
    for (let px = x + radius; px < x + width - radius; px += range(rand, 14, 30)) {
      lobe(px, y + inset + range(rand, -4, 6));
      lobe(px, y + height - inset + range(rand, -6, 4));
    }
    for (let py = y + radius; py < y + height - radius; py += range(rand, 14, 30)) {
      lobe(x + inset + range(rand, -4, 6), py);
      lobe(x + width - inset + range(rand, -6, 4), py);
    }
    m.fill("nonzero");
  },
};
