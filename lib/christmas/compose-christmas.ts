import type { ContributionCalendar } from "@/lib/contributions/types";
import { cellOrigin, type GardenGeometry } from "@/lib/garden/geometry";
import type { ChristmasDecor, ChristmasTree, Fence, FenceStyle, LightBulb } from "@/lib/garden/types";
import { createRandom, hashString, range } from "@/lib/random";

const MAX_TREES = 3;
const MIN_WEEKS_APART = 8;

export const lightColors = ["#ff4d3d", "#ffc93c", "#3fbf5f", "#4aa8ff", "#ff7ac0"] as const;

/** Hang a bulb on every nth post, so the spacing looks alike for all styles. */
const BULB_EVERY: Record<FenceStyle, number> = { rail: 1, picket: 2, stone: 2 };

/** One tree on each of the busiest days, kept apart so they don't crowd. */
function plantTrees(calendar: ContributionCalendar, g: GardenGeometry): ChristmasTree[] {
  // Calendars that only spell text (the 404 page) have no real busiest day.
  if (calendar.total === 0) return [];

  const chosen: ContributionCalendar["days"] = [];
  for (const day of [...calendar.days].sort((a, b) => b.count - a.count)) {
    if (day.count === 0 || chosen.length === MAX_TREES) break;
    if (chosen.every((c) => Math.abs(c.week - day.week) >= MIN_WEEKS_APART)) chosen.push(day);
  }

  return chosen.map((day, i) => {
    const { x, y } = cellOrigin(g, day.week, day.weekday);
    return {
      x: x + g.cellWidth / 2,
      y: y + g.cellHeight / 2,
      radius: i === 0 ? 26 : 21,
      seed: hashString(`${calendar.username}:${day.date}`),
    };
  });
}

function fenceLights(fences: readonly Fence[]): LightBulb[] {
  return fences.flatMap((fence) =>
    fence.posts
      .filter((_, i) => i % BULB_EVERY[fence.style] === 0)
      .map((p, i) => ({ x: p.x + p.nx * 2.6, y: p.y + p.ny * 2.6, r: 1.25, color: lightColors[i % lightColors.length] })),
  );
}

function treeLights(tree: ChristmasTree): LightBulb[] {
  const rand = createRandom(tree.seed ^ 0x11647);
  const bulbs: LightBulb[] = [];
  for (const [ring, n] of [[0.82, 7], [0.5, 4]] as const) {
    const spin = rand() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = spin + (i / n) * Math.PI * 2 + range(rand, -0.12, 0.12);
      const d = tree.radius * ring;
      bulbs.push({ x: tree.x + Math.cos(a) * d, y: tree.y + Math.sin(a) * d, r: 1.3, color: lightColors[(i + n) % lightColors.length] });
    }
  }
  return bulbs;
}

export function composeChristmas(calendar: ContributionCalendar, g: GardenGeometry, fences: readonly Fence[]): ChristmasDecor {
  const trees = plantTrees(calendar, g);
  return { trees, fenceLights: fenceLights(fences), treeLights: trees.flatMap(treeLights) };
}
