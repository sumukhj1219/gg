import { createRandom, pick, range } from "@/lib/random";
import { DotBatch, ellipse, slabTopPath, TAU } from "../canvas-utils";
import { soilColors } from "../palette";
import type { ScenePainter } from "../types";

/** Textured topsoil: tonal blotches, fine grain and small clods. */
export const soilPainter: ScenePainter = {
  paint(ctx, { geometry: g, seed }) {
    const { x, y, width, height } = g.slab;
    const rand = createRandom(seed ^ 0x5011);
    const top = slabTopPath(g);

    ctx.fillStyle = soilColors.base;
    ctx.fill(top);
    ctx.clip(top);

    for (let i = 0; i < (width * height) / 1800; i++) {
      const bx = range(rand, x, x + width);
      const by = range(rand, y, y + height);
      const r = range(rand, 14, 46);
      const dark = rand() < 0.55;
      const gradient = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      gradient.addColorStop(0, dark ? "rgba(20,12,6,0.22)" : "rgba(130,96,62,0.14)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, TAU);
      ctx.fill();
    }

    const grain = new DotBatch();
    for (let i = 0; i < (width * height) / 5; i++) {
      grain.add(pick(rand, soilColors.speckles), range(rand, x, x + width), range(rand, y, y + height), range(rand, 0.25, 0.85));
    }
    grain.fill(ctx);

    for (let i = 0; i < (width * height) / 320; i++) {
      const cx = range(rand, x, x + width);
      const cy = range(rand, y, y + height);
      const r = range(rand, 0.8, 1.8);
      ellipse(ctx, cx + 0.5, cy + 0.7, r, r * 0.8, 0);
      ctx.fillStyle = "rgba(15,9,4,0.55)";
      ctx.fill();
      ellipse(ctx, cx, cy, r, r * 0.8, 0);
      ctx.fillStyle = pick(rand, soilColors.speckles.slice(2));
      ctx.fill();
    }
  },
};
