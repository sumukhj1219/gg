import { composePatch, type PatchSpec } from "../compose-patch";
import { paintPatchSnow } from "./painters/christmas";
import { PlantLayerPainter } from "./painters/plant-layer";
import { defaultPlantPainters } from "./painters/plants";
import type { Ctx } from "./types";

const plants = new PlantLayerPainter(defaultPlantPainters);

function scratch(width: number, height: number) {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(width, height);
  return Object.assign(document.createElement("canvas"), { width, height });
}

export function paintMeadowPatch(ctx: Ctx, spec: PatchSpec, ratio: number) {
  ctx.clearRect(0, 0, spec.width, spec.height);
  ctx.save();
  plants.paint(ctx, composePatch(spec));
  if (spec.snowy) paintPatchSnow(ctx, spec);
  ctx.restore();

  const mask = scratch(ctx.canvas.width, ctx.canvas.height);
  const m = mask.getContext("2d") as unknown as Ctx;
  m.setTransform(ratio, 0, 0, ratio, 0, 0);
  m.globalCompositeOperation = "lighter";
  for (const lobe of spec.lobes) {
    m.save();
    m.translate(lobe.x, lobe.y);
    m.scale(lobe.rx * 1.12, lobe.ry * 1.12);
    const g = m.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.55, "rgba(0,0,0,0.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = g;
    m.fillRect(-1, -1, 2, 2);
    m.restore();
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask as CanvasImageSource, 0, 0);
  ctx.restore();
}
