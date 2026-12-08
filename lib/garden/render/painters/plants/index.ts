import type { AnyPlantPainter } from "../../types";
import { blossomPainter } from "./blossom";
import { cloverPainter } from "./clover";
import { flowerPainter } from "./flower";
import { grassPainter } from "./grass";
import { mossPainter } from "./moss";
import { pebblePainter } from "./pebble";
import { shrubPainter } from "./shrub";

/** Register new plant kinds here; nothing else in the renderer changes. */
export const defaultPlantPainters: readonly AnyPlantPainter[] = [
  pebblePainter,
  mossPainter,
  cloverPainter,
  grassPainter,
  shrubPainter,
  flowerPainter,
  blossomPainter,
];
