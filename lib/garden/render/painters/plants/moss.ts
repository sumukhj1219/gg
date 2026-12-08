import { createRandom, range } from "@/lib/random";
import { DotBatch, softShadow } from "../../canvas-utils";
import { light, mossColors } from "../../palette";
import type { PlantPainter } from "../../types";

/**
 * Cushion moss: dense clusters of tiny bumps, lighter toward each
 * cushion's crown and its lit side. Drawn in batched passes for speed.
 */
export const mossPainter: PlantPainter<"moss"> = {
  kind: "moss",
  layer: 1,
  paint(ctx, patches) {
    for (const m of patches) softShadow(ctx, m.x + 1.5, m.y + 2, m.radius * 1.35, 0.4);

    const shadows = new DotBatch();
    const body = new DotBatch();
    const highlights = new DotBatch();
    const tones = mossColors.tones;

    for (const m of patches) {
      const rand = createRandom(m.seed);
      const dots = Math.round(m.radius * m.radius * 1.5);
      for (let i = 0; i < dots; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = m.radius * Math.sqrt(rand());
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const r = range(rand, 0.55, 1.4);

        const crown = 1 - dist / m.radius;
        const lit = -(dx * light.dx + dy * light.dy) / m.radius; // >0 toward light
        const height = Math.min(0.999, Math.max(0, crown * 0.55 + lit * 0.25 + rand() * 0.45));

        shadows.add(mossColors.shadow, m.x + dx + 0.7, m.y + dy + 0.9, r * 1.1);
        body.add(tones[Math.floor(height * tones.length)], m.x + dx, m.y + dy, r);
        if (height > 0.68 && rand() < 0.4) {
          highlights.add(mossColors.highlight, m.x + dx - r * 0.35, m.y + dy - r * 0.35, r * 0.45);
        }
      }
    }

    shadows.fill(ctx);
    body.fill(ctx);
    highlights.fill(ctx);
  },
};
