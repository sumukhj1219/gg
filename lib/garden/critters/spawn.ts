import type { GardenScene } from "../types";
import { Bee } from "./bee";
import { Butterfly } from "./butterfly";
import { FairyLights } from "./fairy-lights";
import { Ladybug } from "./ladybug";
import { Robin } from "./robin";
import type { Critter, CritterWorld, Vec } from "./types";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function perchesOf(scene: GardenScene): Vec[] {
  const plants = scene.plants
    .filter((p) => p.kind === "flower" || p.kind === "shrub" || p.kind === "blossom")
    .map((p) => ({ x: p.x, y: p.y }));
  const posts = scene.fences
    .filter((f) => f.style !== "stone")
    .flatMap((f) => f.posts.filter((_, i) => i % 4 === 0))
    .map((p) => ({ x: p.x, y: p.y }));
  return [...plants, ...posts];
}

export function spawnCritters(scene: GardenScene, world: CritterWorld): Critter[] {
  if (scene.christmas) {
    const { fenceLights, treeLights } = scene.christmas;
    const robins = clamp(Math.round(scene.geometry.cols / 12), 2, 4);
    return [new FairyLights([...fenceLights, ...treeLights]), ...Array.from({ length: robins }, () => new Robin(world))];
  }

  const flowers = scene.plants.filter((p) => p.kind === "flower").length;
  const moss = scene.plants.filter((p) => p.kind === "moss").length;

  const make = <T extends Critter>(n: number, create: () => T) => Array.from({ length: n }, create);
  return [
    ...make(clamp(Math.round(moss / 140), 1, 7), () => new Ladybug(world)),
    ...make(flowers ? clamp(Math.round(flowers / 30), 1, 4) : 0, () => new Bee(world)),
    ...make(clamp(1 + Math.round(flowers / 25), 2, 6), () => new Butterfly(world)),
  ];
}
