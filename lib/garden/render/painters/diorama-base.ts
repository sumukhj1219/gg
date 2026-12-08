import { createRandom, pick, range } from "@/lib/random";
import { ellipse, slabFacePath } from "../canvas-utils";
import { pebbleColors, soilColors } from "../palette";
import type { ScenePainter } from "../types";

/** Drop shadow and the layered-earth front face that makes it a diorama. */
export const dioramaBasePainter: ScenePainter = {
  paint(ctx, { geometry: g, seed }) {
    const { x, y, width, height } = g.slab;
    const bottom = y + height + g.depth;
    const face = slabFacePath(g);

    // Grounding shadow on the "table".
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 20;
    ctx.fillStyle = soilColors.faceBottom;
    ctx.fill(face);
    ctx.restore();

    // Earth face, darker with depth.
    const depthGradient = ctx.createLinearGradient(0, y + height, 0, bottom);
    depthGradient.addColorStop(0, soilColors.faceTop);
    depthGradient.addColorStop(1, soilColors.faceBottom);
    ctx.fillStyle = depthGradient;
    ctx.fill(face);

    ctx.clip(face);
    const rand = createRandom(seed ^ 0xa11ce);

    // Wavy strata bands.
    soilColors.strata.forEach((color, i) => {
      const bandY = y + height + 5 + i * 7;
      ctx.beginPath();
      ctx.moveTo(x, bandY);
      for (let px = x; px <= x + width; px += 18) {
        ctx.lineTo(px, bandY + Math.sin(px * 0.045 + i * 2 + rand()) * 1.6);
      }
      ctx.lineTo(x + width, bandY + 3.5);
      for (let px = x + width; px >= x; px -= 18) {
        ctx.lineTo(px, bandY + 3.5 + Math.sin(px * 0.06 + i) * 1.2);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = color;
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Embedded stones and roots.
    for (let i = 0; i < width / 9; i++) {
      const px = range(rand, x, x + width);
      const py = range(rand, y + height + 3, bottom - 3);
      const tone = pick(rand, pebbleColors);
      ellipse(ctx, px, py, range(rand, 0.8, 2.4), range(rand, 0.6, 1.5), rand() * Math.PI);
      ctx.fillStyle = rand() < 0.6 ? tone.dark : "#24180f";
      ctx.fill();
    }

    // Curvature shading at the ends and a soft lip under the top surface.
    const sides = ctx.createLinearGradient(x, 0, x + width, 0);
    sides.addColorStop(0, "rgba(0,0,0,0.45)");
    sides.addColorStop(0.04, "rgba(0,0,0,0)");
    sides.addColorStop(0.96, "rgba(0,0,0,0)");
    sides.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = sides;
    ctx.fill(face);

    const lip = ctx.createLinearGradient(0, y + height, 0, y + height + 6);
    lip.addColorStop(0, "rgba(0,0,0,0.5)");
    lip.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lip;
    ctx.fillRect(x, y + height, width, 6);
  },
};
