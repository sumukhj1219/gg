import type { GardenScene, PlantKind, PlantOf } from "../types";

export type Ctx = CanvasRenderingContext2D;

/** One full-scene pass (base, soil, lighting…). */
export interface ScenePainter {
  paint(ctx: Ctx, scene: GardenScene): void;
}

/** Draws every plant of one kind. Receives them all so it can batch. */
export interface PlantPainter<K extends PlantKind = PlantKind> {
  kind: K;
  /** Lower layers draw first. */
  layer: number;
  paint(ctx: Ctx, plants: PlantOf<K>[]): void;
}

export type AnyPlantPainter = { [K in PlantKind]: PlantPainter<K> }[PlantKind];
