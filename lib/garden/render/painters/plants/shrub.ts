import { createRandom, range } from "@/lib/random";
import { ellipse, softShadow, TAU } from "../../canvas-utils";
import { flowerColors, leafColors, light } from "../../palette";
import type { PlantPainter } from "../../types";

/** Small domed bush built from overlapping leaves, lit from the top-left. */
export const shrubPainter: PlantPainter<"shrub"> = {
  kind: "shrub",
  layer: 4,
  paint(ctx, shrubs) {
    for (const s of shrubs) {
      const rand = createRandom(s.seed);
      const R = range(rand, 6, 8.5) * s.size;

      softShadow(ctx, s.x + R * 0.45, s.y + R * 0.6, R * 1.6, 0.6);
      ctx.fillStyle = leafColors[0];
      ctx.beginPath();
      ctx.arc(s.x, s.y, R, 0, TAU);
      ctx.fill();

      const leaves = Array.from({ length: Math.round(R * 6) }, () => {
        const a = rand() * TAU;
        const d = R * Math.sqrt(rand()) * 0.92;
        const dx = Math.cos(a) * d;
        const dy = Math.sin(a) * d;
        const dome = 1 - d / R;
        const lit = -(dx * light.dx + dy * light.dy) / R;
        return { dx, dy, rot: rand() * Math.PI, h: dome * 0.6 + lit * 0.35 + rand() * 0.3, len: range(rand, 1.6, 2.6) };
      }).sort((a, b) => a.h - b.h);

      for (const l of leaves) {
        const tone = Math.min(leafColors.length - 1, Math.max(1, Math.floor(l.h * leafColors.length)));
        ellipse(ctx, s.x + l.dx + 0.5, s.y + l.dy + 0.7, l.len, l.len * 0.55, l.rot);
        ctx.fillStyle = "rgba(5, 12, 3, 0.35)";
        ctx.fill();
        ellipse(ctx, s.x + l.dx, s.y + l.dy, l.len, l.len * 0.55, l.rot);
        ctx.fillStyle = leafColors[tone];
        ctx.fill();
      }

      // Some bushes carry tiny blossoms.
      if (rand() < 0.45) {
        ctx.fillStyle = flowerColors.white.petal;
        for (let i = 0; i < 6; i++) {
          const a = rand() * TAU;
          const d = R * 0.75 * Math.sqrt(rand());
          ctx.beginPath();
          ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 0.75, 0, TAU);
          ctx.fill();
        }
      }
    }
  },
};
