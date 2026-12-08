import type { ContributionCalendar } from "@/lib/contributions/types";
import { createRandom, pick, range, type Random } from "@/lib/random";
import { cellOrigin, type GardenGeometry } from "./geometry";
import type { Fence, FencePost, FenceStyle } from "./types";

/** Distance between posts for each style (px). */
const SPACING: Record<FenceStyle, number> = { rail: 12, picket: 5.6, stone: 5 };
const STYLES: readonly FenceStyle[] = ["rail", "rail", "picket", "stone"];

interface Area {
  col: number;
  row: number;
  cols: number;
  rows: number;
}

const overlaps = (a: Area, b: Area) =>
  a.col < b.col + b.cols + 1 && b.col < a.col + a.cols + 1 && a.row < b.row + b.rows && b.row < a.row + a.rows;

/**
 * Samples a wobbly rounded loop (a squircle with low-frequency bumps)
 * at even spacing, so the enclosure never looks drawn with a ruler.
 */
function loop(rand: Random, cx: number, cy: number, a: number, b: number, spacing: number): FencePost[] {
  const p1 = rand() * 6.28;
  const p2 = rand() * 6.28;
  const dense = Array.from({ length: 480 }, (_, i) => {
    const t = (i / 480) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const wobble = 1 + 0.05 * Math.sin(3 * t + p1) + 0.035 * Math.sin(5 * t + p2);
    return {
      x: cx + a * wobble * Math.sign(c) * Math.abs(c) ** 0.55,
      y: cy + b * wobble * Math.sign(s) * Math.abs(s) ** 0.55,
    };
  });

  const posts: FencePost[] = [];
  let carry = 0;
  for (let i = 0; i < dense.length; i++) {
    const p = dense[i];
    const q = dense[(i + 1) % dense.length];
    carry += Math.hypot(q.x - p.x, q.y - p.y);
    if (carry < spacing) continue;
    carry = 0;
    const tx = q.x - p.x;
    const ty = q.y - p.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = ty / len;
    const ny = -tx / len;
    const jitter = range(rand, -1.1, 1.1);
    posts.push({ x: p.x + nx * jitter, y: p.y + ny * jitter, nx, ny, lean: range(rand, -1, 1) });
  }
  return posts;
}

/** Keeps a contiguous run of the loop: fences are left open, not sealed. */
function openRun<T>(rand: Random, items: T[]): T[] {
  const keep = Math.round(items.length * range(rand, 0.5, 0.92));
  const start = Math.floor(rand() * items.length);
  return Array.from({ length: keep }, (_, i) => items[(start + i) % items.length]);
}

/**
 * Places a few imperfect barricades, preferring to protect the busiest
 * patches. Deterministic per user.
 */
export function composeFences(calendar: ContributionCalendar, g: GardenGeometry, seed: number): Fence[] {
  const rand = createRandom(seed ^ 0xfe7ce);
  if (g.cols < 8) return [];

  const busy = calendar.days.filter((d) => d.level >= 2);
  const candidates = busy.length >= 3 ? busy : calendar.days;
  if (!candidates.length) return [];

  const target = 2 + Math.floor(rand() * 3) + (g.cols > 40 ? 1 : 0);
  const areas: Area[] = [];
  const fences: Fence[] = [];

  for (let attempt = 0; attempt < 40 && fences.length < target; attempt++) {
    const center = pick(rand, candidates);
    const cols = 4 + Math.floor(rand() * 6);
    const rows = 2 + Math.floor(rand() * 3);
    const area: Area = {
      col: Math.min(g.cols - cols, Math.max(0, center.week - Math.floor(cols / 2))),
      row: Math.min(g.rows - rows, Math.max(0, center.weekday - Math.floor(rows / 2))),
      cols,
      rows,
    };
    if (areas.some((a) => overlaps(a, area))) continue;
    areas.push(area);

    const topLeft = cellOrigin(g, area.col, area.row);
    const bottomRight = cellOrigin(g, area.col + area.cols, area.row + area.rows);
    const style = pick(rand, STYLES);
    const all = loop(
      rand,
      (topLeft.x + bottomRight.x) / 2,
      (topLeft.y + bottomRight.y) / 2,
      (bottomRight.x - topLeft.x) / 2 + 2,
      (bottomRight.y - topLeft.y) / 2 + 2,
      SPACING[style],
    );

    // Lose a few pickets/stones outright; rails get missing sections instead.
    const posts = openRun(rand, all).filter(() => style === "rail" || rand() > 0.07);
    const gaps = posts.map(() => rand() < (style === "rail" ? 0.12 : 0.04));
    fences.push({ style, posts, gaps, seed: Math.floor(rand() * 2 ** 31) });
  }

  return fences;
}
