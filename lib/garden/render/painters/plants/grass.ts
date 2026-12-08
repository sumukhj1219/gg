import { createRandom, range } from "@/lib/random";
import { grassColors, light } from "../../palette";
import type { Ctx, PlantPainter } from "../../types";

function blade(ctx: Ctx, x: number, y: number, angle: number, length: number, width: number, bend: number) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const px = -dy * width;
  const py = dx * width;
  const tipX = x + dx * length + -dy * bend;
  const tipY = y + dy * length + dx * bend;
  const midX = x + dx * length * 0.5 + -dy * bend * 0.4;
  const midY = y + dy * length * 0.5 + dx * bend * 0.4;

  ctx.beginPath();
  ctx.moveTo(x + px, y + py);
  ctx.quadraticCurveTo(midX + px * 0.6, midY + py * 0.6, tipX, tipY);
  ctx.quadraticCurveTo(midX - px * 0.6, midY - py * 0.6, x - px, y - py);
  ctx.closePath();
}

/** Grass tufts seen from above: tapered blades fanning out from a crown. */
export const grassPainter: PlantPainter<"grass"> = {
  kind: "grass",
  layer: 3,
  paint(ctx, tufts) {
    for (const t of tufts) {
      const rand = createRandom(t.seed);
      const blades = 5 + Math.floor(rand() * 6);
      const spin = rand() * Math.PI * 2;

      const shapes = Array.from({ length: blades }, (_, i) => ({
        angle: spin + (i / blades) * Math.PI * 2 + range(rand, -0.4, 0.4),
        length: range(rand, 4, 9.5) * t.size,
        width: range(rand, 0.55, 0.95) * t.size,
        bend: range(rand, -2.5, 2.5),
        ox: range(rand, -1, 1),
        oy: range(rand, -1, 1),
      }));

      ctx.fillStyle = "rgba(6, 12, 3, 0.45)";
      for (const s of shapes) {
        blade(ctx, t.x + s.ox + light.shadowX, t.y + s.oy + light.shadowY, s.angle, s.length, s.width * 1.2, s.bend);
        ctx.fill();
      }

      // Shorter blades sit lower in the tuft, so they're darker and drawn first.
      shapes.sort((a, b) => a.length - b.length);
      for (const s of shapes) {
        const facing = Math.cos(s.angle) * light.dx + Math.sin(s.angle) * light.dy;
        const tone = Math.min(grassColors.length - 1, Math.max(0, Math.round((s.length / (9.5 * t.size)) * 3 + facing * 1.5 + rand())));
        ctx.fillStyle = grassColors[tone];
        blade(ctx, t.x + s.ox, t.y + s.oy, s.angle, s.length, s.width, s.bend);
        ctx.fill();
      }
    }
  },
};
