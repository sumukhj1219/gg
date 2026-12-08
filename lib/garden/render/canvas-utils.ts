import type { GardenGeometry } from "../geometry";
import type { Ctx } from "./types";

export const TAU = Math.PI * 2;

/**
 * Collects many circles per color into one path each, so thousands of
 * moss dots cost a handful of fill calls.
 */
export class DotBatch {
  private readonly paths = new Map<string, Path2D>();

  add(color: string, x: number, y: number, r: number) {
    let path = this.paths.get(color);
    if (!path) this.paths.set(color, (path = new Path2D()));
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, TAU);
  }

  fill(ctx: Ctx) {
    for (const [color, path] of this.paths) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    this.paths.clear();
  }
}

export function slabTopPath(g: GardenGeometry, extendBottom = 0) {
  const { x, y, width, height, radius } = g.slab;
  const path = new Path2D();
  path.roundRect(x, y, width, height + extendBottom, radius);
  return path;
}

/** Visible front face of the slab, below the top surface. */
export function slabFacePath(g: GardenGeometry) {
  const { x, y, width, height, radius } = g.slab;
  const path = new Path2D();
  path.roundRect(x, y + radius, width, height - radius + g.depth, [0, 0, radius, radius]);
  return path;
}

export function softShadow(ctx: Ctx, x: number, y: number, r: number, alpha: number) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, `rgba(10, 6, 2, ${alpha})`);
  gradient.addColorStop(1, "rgba(10, 6, 2, 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, rotation: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
}
