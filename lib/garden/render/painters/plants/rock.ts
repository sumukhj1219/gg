import { createRandom, pick, range } from "@/lib/random";
import { blobOutline } from "../../../shape";
import { DotBatch, softShadow, TAU, traceBlob as trace } from "../../canvas-utils";
import { light, mossColors, pebbleColors } from "../../palette";
import type { PlantPainter } from "../../types";

/** Bigger garden stones: lit top-left, shaded below, a crack, sometimes moss. */
export const rockPainter: PlantPainter<"rock"> = {
  kind: "rock",
  layer: 0,
  paint(ctx, rocks) {
    for (const rock of rocks) {
      const rand = createRandom(rock.seed);
      const r = range(rand, 5, 7.5) * rock.size;
      const tone = pick(rand, pebbleColors);
      const pts = blobOutline(rand, r);
      const { x, y } = rock;

      // Grounding: soft contact shadow plus a firm cast shadow.
      softShadow(ctx, x + r * 0.35, y + r * 0.45, r * 1.7, 0.5);
      trace(ctx, pts, x + light.shadowX * 1.6, y + light.shadowY * 1.6);
      ctx.fillStyle = "rgba(10, 6, 2, 0.45)";
      ctx.fill();

      // Body
      const body = ctx.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.1, x, y, r * 1.25);
      body.addColorStop(0, tone.light);
      body.addColorStop(0.55, tone.dark);
      body.addColorStop(1, "#2c2621");
      trace(ctx, pts, x, y);
      ctx.fillStyle = body;
      ctx.fill();

      // Raised lit face on the upper-left
      ctx.save();
      trace(ctx, pts, x, y);
      ctx.clip();
      const face = ctx.createLinearGradient(x - r, y - r, x + r * 0.3, y + r * 0.3);
      face.addColorStop(0, "rgba(255, 250, 240, 0.35)");
      face.addColorStop(1, "rgba(255, 250, 240, 0)");
      trace(ctx, pts, x - r * 0.12, y - r * 0.15, 0.78);
      ctx.fillStyle = face;
      ctx.fill();

      // Surface speckle
      const grain = new DotBatch();
      for (let i = 0; i < r * 5; i++) {
        const a = rand() * TAU;
        const d = r * Math.sqrt(rand());
        grain.add(rand() < 0.5 ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.15)", x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, range(rand, 0.15, 0.4));
      }
      grain.fill(ctx);

      // A hairline crack
      if (rand() < 0.7) {
        const a = rand() * TAU;
        ctx.strokeStyle = "rgba(20, 14, 10, 0.55)";
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.7);
        ctx.quadraticCurveTo(
          x + range(rand, -r, r) * 0.3,
          y + range(rand, -r, r) * 0.3,
          x + Math.cos(a + 2.4) * r * 0.5,
          y + Math.sin(a + 2.4) * r * 0.4,
        );
        ctx.stroke();
      }

      // Moss cap on the shaded, damp side
      if (rand() < 0.45) {
        const moss = new DotBatch();
        const cx = x + r * range(rand, -0.1, 0.35);
        const cy = y + r * range(rand, 0.05, 0.35);
        for (let i = 0; i < r * 6; i++) {
          const a = rand() * TAU;
          const d = r * 0.45 * Math.sqrt(rand());
          moss.add(pick(rand, mossColors.tones.slice(2, 7)), cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, range(rand, 0.45, 0.95));
        }
        moss.fill(ctx);
      }
      ctx.restore();
    }
  },
};
