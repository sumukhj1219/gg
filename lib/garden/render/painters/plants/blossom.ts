import { createRandom, range } from "@/lib/random";
import { DotBatch } from "../../canvas-utils";
import { flowerColors } from "../../palette";
import type { PlantPainter } from "../../types";

/** Pin-head flowers peeking out of the moss, a few per cluster. */
export const blossomPainter: PlantPainter<"blossom"> = {
  kind: "blossom",
  layer: 6,
  paint(ctx, blossoms) {
    const shadows = new DotBatch();
    const petals = new DotBatch();
    const centers = new DotBatch();

    for (const b of blossoms) {
      const rand = createRandom(b.seed);
      const heads = 1 + Math.floor(rand() * 4);
      for (let i = 0; i < heads; i++) {
        const x = b.x + range(rand, -2.5, 2.5);
        const y = b.y + range(rand, -2.5, 2.5);
        const r = range(rand, 0.75, 1.15) * b.size;
        shadows.add("rgba(6, 10, 3, 0.55)", x + 0.6, y + 0.8, r * 1.1);
        // Four tight petals read as a tiny star at this scale.
        for (let p = 0; p < 4; p++) {
          const a = (p * Math.PI) / 2 + rand() * 0.4;
          petals.add(flowerColors.white.petal, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.6);
        }
        centers.add(flowerColors.white.center, x, y, r * 0.3);
      }
    }

    shadows.fill(ctx);
    petals.fill(ctx);
    centers.fill(ctx);
  },
};
