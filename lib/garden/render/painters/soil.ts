import { createRandom, pick, range } from "@/lib/random";
import { bedPath, DotBatch, ellipse, TAU } from "../canvas-utils";
import { soilColors } from "../palette";
import type { ScenePainter } from "../types";

/** Grain dots per path fill: keeps each build step short. */
const GRAIN_CHUNK = 8000;

/** Flat textured topsoil: tonal blotches, fine grain and small clods. */
export const soilPainter: ScenePainter = {
  paint(ctx, scene) {
    const steps = this.steps!(ctx, scene);
    while (!steps.next().done);
  },

  *steps(ctx, { geometry: g, seed }) {
    // Paint past the bed so the feathered edge fades soil, not a hard border.
    const grow = g.feather;
    const x = g.slab.x - grow;
    const y = g.slab.y - grow;
    const width = g.slab.width + grow * 2;
    const height = g.slab.height + grow * 2;
    const rand = createRandom(seed ^ 0x5011);
    const area = bedPath(g, grow);

    ctx.fillStyle = soilColors.base;
    ctx.fill(area);
    ctx.clip(area);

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
    yield;

    let grain = new DotBatch();
    const grains = (width * height) / 5;
    for (let i = 0; i < grains; i++) {
      grain.add(pick(rand, soilColors.speckles), range(rand, x, x + width), range(rand, y, y + height), range(rand, 0.25, 0.85));
      if ((i + 1) % GRAIN_CHUNK === 0) {
        grain.fill(ctx);
        grain = new DotBatch();
        yield;
      }
    }
    grain.fill(ctx);
    yield;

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
