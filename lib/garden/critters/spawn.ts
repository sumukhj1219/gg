import type { GardenScene } from "../types";
import { Bee } from "./bee";
import { Butterfly } from "./butterfly";
import { Ladybug } from "./ladybug";
import type { Critter, CritterWorld, Vec } from "./types";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Flowers and shrubs critters can visit. */
export function perchesOf(scene: GardenScene): Vec[] {
  const plants = scene.plants
    .filter((p) => p.kind === "flower" || p.kind === "shrub" || p.kind === "blossom")
    .map((p) => ({ x: p.x, y: p.y }));
  // The odd fence post makes a good resting spot too.
  const posts = scene.fences
    .filter((f) => f.style !== "stone")
    .flatMap((f) => f.posts.filter((_, i) => i % 4 === 0))
    .map((p) => ({ x: p.x, y: p.y }));
  return [...plants, ...posts];
}

/** A livelier garden attracts more visitors. */
export function spawnCritters(scene: GardenScene, world: CritterWorld): Critter[] {
  const flowers = scene.plants.filter((p) => p.kind === "flower").length;
  const moss = scene.plants.filter((p) => p.kind === "moss").length;

  const make = <T extends Critter>(n: number, create: () => T) => Array.from({ length: n }, create);
  return [
    ...make(clamp(Math.round(moss / 140), 1, 7), () => new Ladybug(world)),
    ...make(flowers ? clamp(Math.round(flowers / 30), 1, 4) : 0, () => new Bee(world)),
    ...make(clamp(1 + Math.round(flowers / 25), 2, 6), () => new Butterfly(world)),
  ];
}
