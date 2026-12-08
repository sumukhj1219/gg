import type { GardenScene, Plant, PlantKind, PlantOf } from "../types";

export type Ctx = CanvasRenderingContext2D;

export interface ScenePainter {
  paint(ctx: Ctx, scene: GardenScene): void;
  steps?(ctx: Ctx, scene: GardenScene): Generator<void, void>;
}

export interface PlantPainter<K extends PlantKind = PlantKind> {
  kind: K;
  layer: number;
  paint(ctx: Ctx, plants: PlantOf<K>[]): void;
}

export type AnyPlantPainter = { [K in PlantKind]: PlantPainter<K> }[PlantKind];

export interface PlantsPainter {
  paint(ctx: Ctx, plants: Plant[]): void;
}

export interface Layer {
  canvas: HTMLCanvasElement;
  ctx: Ctx;
}

export interface Sprite {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  col: number;
  row: number;
}

export interface GardenLayers {
  ratio: number;
  ground: Layer;
  sprites: Sprite[];
  structures: Layer;
  overlay: Layer;
  mask: Layer;
}
