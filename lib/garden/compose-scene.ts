import type { ContributionCalendar } from "@/lib/contributions/types";
import { chance, count, createRandom, hashString, pick, range, type Random } from "@/lib/random";
import { composeFences } from "./compose-fences";
import { cellOrigin, createGeometry } from "./geometry";
import type { GardenScene, Plant } from "./types";
import { flowerPalettes, vegetationByLevel, type VegetationProfile } from "./vegetation";

/** Lets plants spill slightly past their cell so the grid reads as organic. */
const SPILL = 0.2;

interface Cell {
  x: number;
  y: number;
  col: number;
  row: number;
  width: number;
  height: number;
}

function scatter(rand: Random, { x, y, col, row, width, height }: Cell) {
  return {
    col,
    row,
    x: x + range(rand, -SPILL, 1 + SPILL) * width,
    y: y + range(rand, -SPILL, 1 + SPILL) * height,
    seed: Math.floor(rand() * 2 ** 31),
  };
}

function plantCell(rand: Random, profile: VegetationProfile, cell: Cell): Plant[] {
  const plants: Plant[] = [];
  const add = (n: number, make: () => Plant) => {
    for (let i = count(rand, n); i > 0; i--) plants.push(make());
  };

  add(profile.pebbles, () => ({ kind: "pebble", size: range(rand, 0.45, 1), ...scatter(rand, cell) }));
  add(profile.rocks, () => ({ kind: "rock", size: range(rand, 0.75, 1.3), ...scatter(rand, cell) }));
  add(profile.moss, () => ({
    kind: "moss",
    size: 1,
    radius: range(rand, ...profile.mossRadius),
    ...scatter(rand, cell),
  }));
  add(profile.clover, () => ({ kind: "clover", size: range(rand, 0.8, 1.2), ...scatter(rand, cell) }));
  add(profile.grass, () => ({ kind: "grass", size: range(rand, 0.7, 1.25), ...scatter(rand, cell) }));
  add(profile.blossoms, () => ({ kind: "blossom", size: range(rand, 0.7, 1.2), ...scatter(rand, cell) }));
  add(profile.shrubs, () => ({ kind: "shrub", size: range(rand, 0.8, 1.2), ...scatter(rand, cell) }));
  add(profile.flowers, () => ({
    kind: "flower",
    size: range(rand, 0.8, 1.2),
    palette: pick(rand, flowerPalettes),
    ...scatter(rand, cell),
  }));

  return plants;
}

/** Turns a contribution calendar into a deterministic garden scene. */
export function composeScene(calendar: ContributionCalendar): GardenScene {
  const geometry = createGeometry(Math.max(calendar.weeks, 1));
  const seed = hashString(calendar.username.toLowerCase());
  const plants: Plant[] = [];

  for (const day of calendar.days) {
    const rand = createRandom(seed ^ hashString(day.date));
    const { x, y } = cellOrigin(geometry, day.week, day.weekday);
    const cell = { x, y, col: day.week, row: day.weekday, width: geometry.cellWidth, height: geometry.cellHeight };
    plants.push(...plantCell(rand, vegetationByLevel[day.level], cell));
  }

  // Sparse wild growth in the soil border so the edges don't look trimmed.
  const rand = createRandom(seed);
  const { slab } = geometry;
  for (let i = 0; i < geometry.cols * 0.8; i++) {
    const onTop = chance(rand, 0.5);
    const x = range(rand, slab.x + 8, slab.x + slab.width - 8);
    const y = onTop ? range(rand, slab.y + 4, slab.y + 14) : range(rand, slab.y + slab.height - 14, slab.y + slab.height - 4);
    const col = Math.min(geometry.cols - 1, Math.max(0, Math.floor((x - cellOrigin(geometry, 0, 0).x) / geometry.cellWidth)));
    plants.push({
      kind: chance(rand, 0.6) ? "pebble" : "grass",
      x,
      y,
      col,
      row: onTop ? -1 : geometry.rows,
      size: range(rand, 0.5, 0.9),
      seed: Math.floor(rand() * 2 ** 31),
    });
  }

  return { geometry, seed, plants, fences: composeFences(calendar, geometry, seed) };
}

/** Weeks shown for a garden with no data: one year, like GitHub's calendar. */
const EMPTY_WEEKS = 53;

/** An unplanted bed: just soil, for usernames with no garden. */
export function composeBareScene(username: string): GardenScene {
  return {
    geometry: createGeometry(EMPTY_WEEKS),
    seed: hashString(username.toLowerCase()),
    plants: [],
    fences: [],
  };
}
