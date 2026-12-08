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
}

export interface Pebble extends PlantBase { kind: "pebble" }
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

export type Plant = Pebble | Moss | Grass | Clover | Shrub | Flower | Blossom;
export type PlantKind = Plant["kind"];
export type PlantOf<K extends PlantKind> = Extract<Plant, { kind: K }>;

export interface GardenScene {
  geometry: GardenGeometry;
  seed: number;
  plants: Plant[];
}
