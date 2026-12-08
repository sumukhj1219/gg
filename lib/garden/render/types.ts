import type { GardenScene, Plant, PlantKind, PlantOf } from "../types";

export type Ctx = CanvasRenderingContext2D;

/** One full-scene pass (soil, lighting, edge mask…). */
export interface ScenePainter {
  paint(ctx: Ctx, scene: GardenScene): void;
  /**
   * Optional incremental version of `paint` for heavy painters: same
   * result, but yields between chunks so builds can be time-sliced.
   */
  steps?(ctx: Ctx, scene: GardenScene): Generator<void, void>;
}

/** Draws every plant of one kind. Receives them all so it can batch. */
export interface PlantPainter<K extends PlantKind = PlantKind> {
  kind: K;
  /** Lower layers draw first. */
  layer: number;
  paint(ctx: Ctx, plants: PlantOf<K>[]): void;
}

export type AnyPlantPainter = { [K in PlantKind]: PlantPainter<K> }[PlantKind];

/** Draws an arbitrary set of plants (used per sprite). */
export interface PlantsPainter {
  paint(ctx: Ctx, plants: Plant[]): void;
}

/** An offscreen bitmap drawn at `ratio` device pixels per CSS pixel. */
export interface Layer {
  canvas: HTMLCanvasElement;
  ctx: Ctx;
}

/** The plants of one calendar cell, pre-rendered so they can animate cheaply. */
export interface Sprite {
  canvas: HTMLCanvasElement;
  /** Bounds in scene (CSS px) coordinates. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Pivot the sprite grows from / sinks into: the cell centre. */
  cx: number;
  cy: number;
  col: number;
  row: number;
}

/** Everything needed to composite a garden frame. */
export interface GardenLayers {
  ratio: number;
  ground: Layer;
  sprites: Sprite[];
  /** Fences and other built things, drawn above the plants. */
  structures: Layer;
  overlay: Layer;
  mask: Layer;
}
