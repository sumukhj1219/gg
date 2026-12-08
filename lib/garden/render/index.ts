import { GardenRenderer } from "./garden-renderer";
import { featherEdgePainter } from "./painters/feather-edge";
import { defaultFencePainters, FenceLayerPainter } from "./painters/fences";
import { lightingPainter } from "./painters/lighting";
import { PlantLayerPainter } from "./painters/plant-layer";
import { defaultPlantPainters } from "./painters/plants";
import { soilPainter } from "./painters/soil";

export function createDefaultRenderer() {
  return new GardenRenderer({
    ground: [soilPainter],
    plants: new PlantLayerPainter(defaultPlantPainters),
    structures: [new FenceLayerPainter(defaultFencePainters)],
    overlay: [lightingPainter],
    mask: featherEdgePainter,
  });
}
