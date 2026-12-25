import { GardenRenderer } from "./garden-renderer";
import { featherEdgePainter } from "./painters/feather-edge";
import { christmasDecorPainter, snowBedPainter } from "./painters/christmas";
import { defaultFencePainters, FenceLayerPainter } from "./painters/fences";
import { lightingPainter } from "./painters/lighting";
import { PlantLayerPainter } from "./painters/plant-layer";
import { defaultPlantPainters } from "./painters/plants";
import { soilPainter } from "./painters/soil";

export function createDefaultRenderer() {
  return new GardenRenderer({
    ground: [soilPainter, snowBedPainter],
    plants: new PlantLayerPainter(defaultPlantPainters),
    structures: [new FenceLayerPainter(defaultFencePainters), christmasDecorPainter],
    overlay: [lightingPainter],
    mask: featherEdgePainter,
  });
}
