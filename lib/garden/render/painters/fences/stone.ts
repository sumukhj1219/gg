import { createRandom, pick, range } from "@/lib/random";
import { DotBatch, ellipse } from "../../canvas-utils";
import { light, mossColors, pebbleColors } from "../../palette";
import type { FencePainter } from "./types";

/** Dry-stone edging: two staggered courses of rounded stones, a little moss. */
export const stoneFencePainter: FencePainter = {
  style: "stone",
  paint(ctx, fences) {
    for (const fence of fences) {
      const rand = createRandom(fence.seed);
      const moss = new DotBatch();

      fence.posts.forEach((p, i) => {
        if (fence.gaps[i]) return;
        for (const course of [-1, 1]) {
          if (course > 0 && rand() < 0.25) continue;
          const x = p.x + p.nx * course * 1.3 + range(rand, -0.6, 0.6);
          const y = p.y + p.ny * course * 1.3 + range(rand, -0.6, 0.6);
          const rx = range(rand, 2.3, 3.2);
          const ry = rx * range(rand, 0.65, 0.85);
          const rot = Math.atan2(p.ny, p.nx) + Math.PI / 2 + range(rand, -0.4, 0.4);
          const tone = pick(rand, pebbleColors);

          ellipse(ctx, x + light.shadowX, y + light.shadowY * 1.1, rx, ry, rot);
          ctx.fillStyle = "rgba(10, 6, 2, 0.5)";
          ctx.fill();
          const shade = ctx.createRadialGradient(x - rx * 0.4, y - ry * 0.5, 0, x, y, rx * 1.2);
          shade.addColorStop(0, tone.light);
          shade.addColorStop(1, tone.dark);
          ellipse(ctx, x, y, rx, ry, rot);
          ctx.fillStyle = shade;
          ctx.fill();

          if (rand() < 0.3) {
            for (let k = 0; k < 6; k++) {
              moss.add(pick(rand, mossColors.tones.slice(3, 7)), x + range(rand, -rx, rx) * 0.6, y + range(rand, -ry, ry) * 0.6, range(rand, 0.35, 0.7));
            }
          }
        }
      });
      moss.fill(ctx);
    }
  },
};
