import type { ContributionLevel } from "@/lib/contributions/types";
import type { FlowerPalette } from "./types";

/**
 * How lush a single calendar cell gets for each contribution level.
 * Values are expected counts per cell (fractions are probabilistic).
 * Tune the garden's look here without touching composition or rendering.
 */
export interface VegetationProfile {
  pebbles: number;
  /** Larger stones; kept rare so they read as features. */
  rocks: number;
  moss: number;
  mossRadius: [number, number];
  grass: number;
  clover: number;
  flowers: number;
  shrubs: number;
  /** Tiny star-like blossoms scattered through the moss. */
  blossoms: number;
}

export const vegetationByLevel: Record<ContributionLevel, VegetationProfile> = {
  0: { pebbles: 1.1, rocks: 0.05, moss: 0.15, mossRadius: [3, 5], grass: 0.18, clover: 0, flowers: 0, shrubs: 0, blossoms: 0 },
  1: { pebbles: 0.6, rocks: 0.035, moss: 2.6, mossRadius: [5, 8], grass: 1.2, clover: 0.25, flowers: 0.05, shrubs: 0, blossoms: 0.4 },
  2: { pebbles: 0.35, rocks: 0.025, moss: 4, mossRadius: [8, 11], grass: 1.8, clover: 0.5, flowers: 0.3, shrubs: 0.03, blossoms: 1.5 },
  3: { pebbles: 0.2, rocks: 0.02, moss: 5, mossRadius: [9, 12], grass: 2, clover: 0.5, flowers: 0.8, shrubs: 0.12, blossoms: 3 },
  4: { pebbles: 0.12, rocks: 0.015, moss: 6, mossRadius: [10, 13], grass: 2.2, clover: 0.4, flowers: 1.4, shrubs: 0.3, blossoms: 4.5 },
};

/** Weighted toward white, like wild meadow flowers. */
export const flowerPalettes: readonly FlowerPalette[] = [
  "white", "white", "white", "white", "butter", "butter", "lilac", "blush",
];
