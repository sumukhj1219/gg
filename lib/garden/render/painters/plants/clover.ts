import { createRandom } from "@/lib/random";
import { TAU } from "../../canvas-utils";
import { cloverColors, light } from "../../palette";
import type { Ctx, PlantPainter } from "../../types";

function leaflet(ctx: Ctx, x: number, y: number, angle: number, r: number) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const cx = x + dx * r * 1.25;
  const cy = y + dy * r * 1.25;
  ctx.beginPath();
  ctx.arc(cx - dy * r * 0.55, cy + dx * r * 0.55, r * 0.8, 0, TAU);
  ctx.arc(cx + dy * r * 0.55, cy - dx * r * 0.55, r * 0.8, 0, TAU);
}

export const cloverPainter: PlantPainter<"clover"> = {
  kind: "clover",
  layer: 2,
  paint(ctx, clovers) {
    for (const c of clovers) {
      const rand = createRandom(c.seed);
      const r = 1.6 * c.size;
      const spin = rand() * TAU;
      const angles = [0, 1, 2].map((i) => spin + (i * TAU) / 3);

      ctx.fillStyle = "rgba(6, 12, 3, 0.45)";
      for (const a of angles) {
        leaflet(ctx, c.x + light.shadowX, c.y + light.shadowY, a, r);
        ctx.fill();
      }
      for (const a of angles) {
        const facing = Math.cos(a) * light.dx + Math.sin(a) * light.dy;
        ctx.fillStyle = facing > 0.3 ? cloverColors.light : facing < -0.4 ? cloverColors.dark : cloverColors.leaf;
        leaflet(ctx, c.x, c.y, a, r);
        ctx.fill();
      }
    }
  },
};
