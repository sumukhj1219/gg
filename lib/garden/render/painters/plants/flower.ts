import { createRandom, range } from "@/lib/random";
import { ellipse, TAU } from "../../canvas-utils";
import { flowerColors, grassColors, light } from "../../palette";
import type { PlantPainter } from "../../types";

/** Small clusters of five-petal wildflowers with a pair of leaves. */
export const flowerPainter: PlantPainter<"flower"> = {
  kind: "flower",
  layer: 5,
  paint(ctx, clusters) {
    for (const c of clusters) {
      const rand = createRandom(c.seed);
      const colors = flowerColors[c.palette];
      const blooms = 1 + Math.floor(rand() * 3);

      for (let b = 0; b < blooms; b++) {
        const x = c.x + range(rand, -3.5, 3.5);
        const y = c.y + range(rand, -3.5, 3.5);
        const petal = range(rand, 1.7, 2.4) * c.size;
        const petals = rand() < 0.8 ? 5 : 6;
        const spin = rand() * TAU;

        for (let i = 0; i < 2; i++) {
          const a = rand() * TAU;
          ellipse(ctx, x + Math.cos(a) * petal * 1.6, y + Math.sin(a) * petal * 1.6, petal * 1.2, petal * 0.5, a);
          ctx.fillStyle = grassColors[3 + i];
          ctx.fill();
        }

        ctx.fillStyle = "rgba(8, 10, 4, 0.45)";
        ctx.beginPath();
        ctx.arc(x + light.shadowX * 1.4, y + light.shadowY * 1.4, petal * 1.9, 0, TAU);
        ctx.fill();

        const shade = ctx.createRadialGradient(x, y, 0, x, y, petal * 2.2);
        shade.addColorStop(0, colors.shade);
        shade.addColorStop(0.55, colors.petal);
        ctx.fillStyle = shade;
        for (let i = 0; i < petals; i++) {
          const a = spin + (i / petals) * TAU;
          ellipse(ctx, x + Math.cos(a) * petal * 1.05, y + Math.sin(a) * petal * 1.05, petal * 1.05, petal * 0.68, a);
          ctx.fill();
        }

        ctx.fillStyle = colors.center;
        ctx.beginPath();
        ctx.arc(x, y, petal * 0.48, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.beginPath();
        ctx.arc(x - petal * 0.15, y - petal * 0.15, petal * 0.18, 0, TAU);
        ctx.fill();
      }
    }
  },
};
