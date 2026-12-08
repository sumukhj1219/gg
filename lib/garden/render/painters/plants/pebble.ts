import { createRandom, pick, range } from "@/lib/random";
import { ellipse } from "../../canvas-utils";
import { light, pebbleColors } from "../../palette";
import type { PlantPainter } from "../../types";

export const pebblePainter: PlantPainter<"pebble"> = {
  kind: "pebble",
  layer: 0,
  paint(ctx, pebbles) {
    for (const p of pebbles) {
      const rand = createRandom(p.seed);
      const rx = range(rand, 1.6, 2.6) * p.size;
      const ry = rx * range(rand, 0.6, 0.85);
      const rot = rand() * Math.PI;
      const tone = pick(rand, pebbleColors);

      ellipse(ctx, p.x + light.shadowX, p.y + light.shadowY, rx, ry, rot);
      ctx.fillStyle = "rgba(10, 6, 2, 0.5)";
      ctx.fill();

      const shade = ctx.createRadialGradient(p.x - rx * 0.4, p.y - ry * 0.5, 0, p.x, p.y, rx * 1.2);
      shade.addColorStop(0, tone.light);
      shade.addColorStop(1, tone.dark);
      ellipse(ctx, p.x, p.y, rx, ry, rot);
      ctx.fillStyle = shade;
      ctx.fill();
    }
  },
};
