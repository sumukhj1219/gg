import type { GardenGeometry } from "../geometry";
import type { Point } from "../shape";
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

/** The bed grown outward by `grow` px on every side. */
export function bedPath(g: GardenGeometry, grow = 0) {
  const { x, y, width, height, radius } = g.slab;
  const path = new Path2D();
  path.roundRect(x - grow, y - grow, width + grow * 2, height + grow * 2, radius + grow);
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

/** Smooth closed path through a blob outline's edge midpoints. */
export function traceBlob(ctx: Ctx, pts: readonly Point[], dx: number, dy: number, scale = 1) {
  const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = mid(pts[pts.length - 1], pts[0]);
  ctx.beginPath();
  ctx.moveTo(dx + start.x * scale, dy + start.y * scale);
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % pts.length]);
    ctx.quadraticCurveTo(dx + p.x * scale, dy + p.y * scale, dx + m.x * scale, dy + m.y * scale);
  });
  ctx.closePath();
}
