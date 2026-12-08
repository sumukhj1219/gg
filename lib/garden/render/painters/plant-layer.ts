import type { GardenScene, Plant, PlantKind } from "../../types";
import { slabTopPath } from "../canvas-utils";
import type { AnyPlantPainter, Ctx, ScenePainter } from "../types";

/** Overhang allowed past the front edge so foliage spills over the lip. */
const OVERHANG = 4;

/** Groups plants by kind and hands each group to its registered painter. */
export class PlantLayerPainter implements ScenePainter {
  private readonly painters: AnyPlantPainter[];

  constructor(painters: readonly AnyPlantPainter[]) {
    this.painters = [...painters].sort((a, b) => a.layer - b.layer);
  }

  paint(ctx: Ctx, scene: GardenScene) {
    ctx.clip(slabTopPath(scene.geometry, OVERHANG));

    const groups = new Map<PlantKind, Plant[]>();
    for (const plant of scene.plants) {
      const group = groups.get(plant.kind) ?? [];
      group.push(plant);
      groups.set(plant.kind, group);
    }

    for (const painter of this.painters) {
      const plants = groups.get(painter.kind);
      if (!plants?.length) continue;
      plants.sort((a, b) => a.y - b.y);
      ctx.save();
      painter.paint(ctx, plants as never);
      ctx.restore();
    }
  }
}
