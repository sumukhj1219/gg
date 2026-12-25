import type { GardenGeometry } from "./geometry";

export interface PlantBase {
  x: number;
  y: number;
  size: number;
  seed: number;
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
  nx: number;
  ny: number;
  lean: number;
}

export interface Fence {
  style: FenceStyle;
  posts: FencePost[];
  gaps: boolean[];
  seed: number;
}

export interface ChristmasTree {
  x: number;
  y: number;
  radius: number;
  seed: number;
}

export interface LightBulb {
  x: number;
  y: number;
  r: number;
  color: string;
}

export interface ChristmasDecor {
  trees: ChristmasTree[];
  fenceLights: LightBulb[];
  treeLights: LightBulb[];
}

export interface GardenScene {
  geometry: GardenGeometry;
  seed: number;
  plants: Plant[];
  fences: Fence[];
  /** Present only while the garden is decorated for Christmas. */
  christmas?: ChristmasDecor;
}
