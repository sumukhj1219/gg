import type { GardenGeometry } from "./geometry";

/**
 * Every visual element in the garden is a plain data record. Painters turn
 * records into pixels, so the scene can be composed, tested or serialized
 * without a canvas.
 */
export interface PlantBase {
  x: number;
  y: number;
  /** Relative size, ~1 is typical. */
  size: number;
  /** Per-element seed for painter-level variation. */
  seed: number;
  /** Calendar cell the plant belongs to (rows -1 / 7 are the soil border). */
  col: number;
  row: number;
}

export interface Pebble extends PlantBase { kind: "pebble" }
export interface Rock extends PlantBase { kind: "rock" }
export interface Moss extends PlantBase { kind: "moss"; radius: number }
export interface Grass extends PlantBase { kind: "grass" }
export interface Clover extends PlantBase { kind: "clover" }
export interface Shrub extends PlantBase { kind: "shrub" }
export interface Blossom extends PlantBase { kind: "blossom" }
export interface Flower extends PlantBase {
  kind: "flower";
  palette: FlowerPalette;
}

export type FlowerPalette = "white" | "butter" | "lilac" | "blush";

export type Plant = Pebble | Rock | Moss | Grass | Clover | Shrub | Flower | Blossom;
export type PlantKind = Plant["kind"];
export type PlantOf<K extends PlantKind> = Extract<Plant, { kind: K }>;

export type FenceStyle = "rail" | "picket" | "stone";

export interface FencePost {
  x: number;
  y: number;
  /** Outward direction of the enclosure at this post (unit vector). */
  nx: number;
  ny: number;
  /** How crooked this post is, -1…1. */
  lean: number;
}

/**
 * A rustic barricade partly enclosing a patch. Posts run along an open,
 * wobbly loop; `gaps[i]` marks a missing section between post i and i+1.
 */
export interface Fence {
  style: FenceStyle;
  posts: FencePost[];
  gaps: boolean[];
  seed: number;
}

export interface GardenScene {
  geometry: GardenGeometry;
  seed: number;
  plants: Plant[];
  fences: Fence[];
}
