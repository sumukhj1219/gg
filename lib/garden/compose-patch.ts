import { createRandom, pick, range, type Random } from "@/lib/random";
import type { Plant } from "./types";
import { flowerPalettes } from "./vegetation";

export interface Lobe {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface PatchSpec {
  width: number;
  height: number;
  lobes: Lobe[];
  seed: number;
  /** Dust the patch with snow and holly berries. */
  snowy?: boolean;
}

const DENSITY = 1 / 26;

export function lobeField(lobes: readonly Lobe[], x: number, y: number) {
  let f = 0;
  for (const l of lobes) f = Math.max(f, 1 - Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry));
  return f;
}

type Weights = Partial<Record<Plant["kind"], number>>;

function weightsAt(f: number): Weights {
  return {
    moss: 0.06 + 0.3 * f,
    grass: 0.3,
    clover: 0.13 * f,
    blossom: 0.16,
    flower: 0.03 + 0.12 * f,
    shrub: 0.05 * f * f,
    pebble: 0.04 * (1 - f),
  };
}

function pickKind(rand: Random, weights: Weights): Plant["kind"] {
  const entries = Object.entries(weights) as [Plant["kind"], number][];
  let roll = rand() * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [kind, w] of entries) if ((roll -= w) <= 0) return kind;
  return "grass";
}

export function composePatch({ width, height, lobes, seed }: PatchSpec): Plant[] {
  const rand = createRandom(seed);
  const plants: Plant[] = [];
  const candidates = Math.round(width * height * DENSITY);

  for (let i = 0; i < candidates; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const f = lobeField(lobes, x, y);
    if (f <= 0 || rand() > f ** 0.55) continue;

    const base = { x, y, col: 0, row: 0, seed: Math.floor(rand() * 2 ** 31) };
    const kind = pickKind(rand, weightsAt(f));
    switch (kind) {
      case "moss":
        plants.push({ ...base, kind, size: 1, radius: range(rand, 6, 13) * (0.55 + 0.6 * f) });
        break;
      case "flower":
        plants.push({ ...base, kind, size: range(rand, 0.85, 1.25), palette: pick(rand, flowerPalettes) });
        break;
      default:
        plants.push({ ...base, kind, size: range(rand, 0.7, 1.2) * (0.75 + 0.4 * f) } as Plant);
    }
  }
  return plants;
}
