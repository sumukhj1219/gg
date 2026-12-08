import { GardenRenderer } from "./garden-renderer";
import { featherEdgePainter } from "./painters/feather-edge";
import { defaultFencePainters, FenceLayerPainter } from "./painters/fences";
import { lightingPainter } from "./painters/lighting";
import { PlantLayerPainter } from "./painters/plant-layer";
import { defaultPlantPainters } from "./painters/plants";
import { soilPainter } from "./painters/soil";

export { composeFrame, type SpriteFrame } from "./compositor";
export { GardenRenderer } from "./garden-renderer";
export type { GardenLayers, PlantPainter, ScenePainter, Sprite } from "./types";

export function createDefaultRenderer() {
  return new GardenRenderer({
    ground: [soilPainter],
    plants: new PlantLayerPainter(defaultPlantPainters),
    structures: [new FenceLayerPainter(defaultFencePainters)],
    overlay: [lightingPainter],
    mask: featherEdgePainter,
  });
}
