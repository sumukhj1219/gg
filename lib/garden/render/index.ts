import { GardenRenderer } from "./garden-renderer";
import { dioramaBasePainter } from "./painters/diorama-base";
import { lightingPainter } from "./painters/lighting";
import { PlantLayerPainter } from "./painters/plant-layer";
import { defaultPlantPainters } from "./painters/plants";
import { soilPainter } from "./painters/soil";

export { GardenRenderer } from "./garden-renderer";
export type { PlantPainter, ScenePainter } from "./types";

export function createDefaultRenderer() {
  return new GardenRenderer([
    dioramaBasePainter,
    soilPainter,
    new PlantLayerPainter(defaultPlantPainters),
    lightingPainter,
  ]);
}
