import { cellOrigin } from "../geometry";
import type { GardenScene, Plant } from "../types";
import { createLayer } from "./layers";
import type { GardenLayers, PlantsPainter, ScenePainter, Sprite } from "./types";

export interface RendererConfig {
  ground: readonly ScenePainter[];
  plants: PlantsPainter;
  structures: readonly ScenePainter[];
  overlay: readonly ScenePainter[];
  mask: ScenePainter;
}

/** How far a plant's pixels (incl. shadow) can reach from its anchor. */
function reach(plant: Plant) {
  return plant.kind === "moss" ? plant.radius * 1.4 + 3 : 22;
}

/** Yields to the browser so a long build never blocks animations or input. */
function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(null);
  });
}

/** Main-thread time a build may take before yielding (ms). */
const FRAME_BUDGET = 6;

/**
 * Renders a scene into reusable layers: static ground, one sprite per
 * calendar cell, structures (fences), a lighting overlay and the
 * feathered edge mask.
 * Animation then only composites bitmaps instead of repainting plants.
 */
export class GardenRenderer {
  constructor(private readonly config: RendererConfig) {}

  /** Builds all layers in one go. */
  build(scene: GardenScene, ratio: number): GardenLayers {
    const steps = this.steps(scene, ratio);
    for (let step = steps.next(); ; step = steps.next()) if (step.done) return step.value;
  }

  /**
   * Builds the layers in small slices between frames, so page animations
   * stay smooth. Resolves `null` if aborted.
   */
  async buildAsync(scene: GardenScene, ratio: number, signal: AbortSignal): Promise<GardenLayers | null> {
    const steps = this.steps(scene, ratio);
    let sliceStart = performance.now();
    for (;;) {
      if (signal.aborted) return null;
      const step = steps.next();
      if (step.done) return step.value;
      if (performance.now() - sliceStart > FRAME_BUDGET) {
        await yieldToMain();
        sliceStart = performance.now();
      }
    }
  }

  /** The build as small units of work; yields between units. */
  private *steps(scene: GardenScene, ratio: number): Generator<void, GardenLayers> {
    const { width, height } = scene.geometry.canvas;
    function* paintLayer(painters: readonly ScenePainter[]) {
      const layer = createLayer(width, height, ratio);
      for (const painter of painters) {
        layer.ctx.save();
        if (painter.steps) yield* painter.steps(layer.ctx, scene);
        else painter.paint(layer.ctx, scene);
        layer.ctx.restore();
        yield;
      }
      return layer;
    }

    const ground = yield* paintLayer(this.config.ground);
    const structures = yield* paintLayer(this.config.structures);
    const overlay = yield* paintLayer(this.config.overlay);
    const mask = yield* paintLayer([this.config.mask]);

    const sprites: Sprite[] = [];
    for (const plants of groupByCell(scene.plants)) {
      sprites.push(this.paintSprite(scene, plants, ratio));
      yield;
    }
    // Lower rows overlap the ones above them, like the original y-sorted draw.
    sprites.sort((a, b) => a.row - b.row || a.col - b.col);

    return { ratio, ground, structures, overlay, mask, sprites };
  }

  private paintSprite(scene: GardenScene, plants: Plant[], ratio: number): Sprite {
    const g = scene.geometry;
    const { col, row } = plants[0];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of plants) {
      const r = reach(p);
      minX = Math.min(minX, p.x - r);
      minY = Math.min(minY, p.y - r);
      maxX = Math.max(maxX, p.x + r);
      maxY = Math.max(maxY, p.y + r);
    }

    const layer = createLayer(maxX - minX, maxY - minY, ratio);
    layer.ctx.translate(-minX, -minY);
    this.config.plants.paint(layer.ctx, plants);

    const origin = cellOrigin(g, col, row);
    return {
      canvas: layer.canvas,
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      cx: origin.x + g.cellWidth / 2,
      cy: origin.y + g.cellHeight / 2,
      col,
      row,
    };
  }
}

function groupByCell(plants: readonly Plant[]): Plant[][] {
  const cells = new Map<string, Plant[]>();
  for (const plant of plants) {
    const key = `${plant.col}:${plant.row}`;
    const group = cells.get(key);
    if (group) group.push(plant);
    else cells.set(key, [plant]);
  }
  return [...cells.values()];
}
