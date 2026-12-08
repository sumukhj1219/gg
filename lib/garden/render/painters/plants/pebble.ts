import { createRandom, pick, range } from "@/lib/random";
import { ellipse } from "../../canvas-utils";
import { light, pebbleColors } from "../../palette";
import type { Ctx, PlantPainter } from "../../types";

function stone(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot: number, tone: (typeof pebbleColors)[number]) {
  ellipse(ctx, x + light.shadowX * 0.7, y + light.shadowY * 0.7, rx, ry, rot);
  ctx.fillStyle = "rgba(10, 6, 2, 0.5)";
  ctx.fill();

  const shade = ctx.createRadialGradient(x - rx * 0.4, y - ry * 0.5, 0, x, y, rx * 1.2);
  shade.addColorStop(0, tone.light);
  shade.addColorStop(1, tone.dark);
  ellipse(ctx, x, y, rx, ry, rot);
  ctx.fillStyle = shade;
  ctx.fill();

  // Tiny specular glint on the lit side.
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  ctx.arc(x - rx * 0.35, y - ry * 0.4, Math.max(0.25, rx * 0.22), 0, Math.PI * 2);
  ctx.fill();
}

/** Small pebbles, often in loose clusters of two or three. */
export const pebblePainter: PlantPainter<"pebble"> = {
  kind: "pebble",
  layer: 0,
  paint(ctx, pebbles) {
    for (const p of pebbles) {
      const rand = createRandom(p.seed);
      const stones = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < stones; i++) {
        const rx = range(rand, 0.9, 1.8) * p.size * (i === 0 ? 1 : 0.7);
        const ry = rx * range(rand, 0.6, 0.85);
        const x = p.x + (i === 0 ? 0 : range(rand, -3.5, 3.5));
        const y = p.y + (i === 0 ? 0 : range(rand, -3, 3));
        stone(ctx, x, y, rx, ry, rand() * Math.PI, pick(rand, pebbleColors));
      }
    }
  },
};
