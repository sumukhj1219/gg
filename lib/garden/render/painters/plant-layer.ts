import type { Plant, PlantKind } from "../../types";
import type { AnyPlantPainter, Ctx, PlantsPainter } from "../types";

/** Groups plants by kind and hands each group to its registered painter. */
export class PlantLayerPainter implements PlantsPainter {
  private readonly painters: AnyPlantPainter[];

  constructor(painters: readonly AnyPlantPainter[]) {
    this.painters = [...painters].sort((a, b) => a.layer - b.layer);
  }

  paint(ctx: Ctx, plants: Plant[]) {
    const groups = new Map<PlantKind, Plant[]>();
    for (const plant of plants) {
      const group = groups.get(plant.kind);
      if (group) group.push(plant);
      else groups.set(plant.kind, [plant]);
    }

    for (const painter of this.painters) {
      const group = groups.get(painter.kind);
      if (!group?.length) continue;
      group.sort((a, b) => a.y - b.y);
      ctx.save();
      painter.paint(ctx, group as never);
      ctx.restore();
    }
  }
}
