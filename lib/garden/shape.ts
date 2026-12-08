import { range, type Random } from "@/lib/random";

export interface Point {
  x: number;
  y: number;
}

/**
 * Irregular rounded outline around the origin: an ellipse with jittered
 * radii. `squash` flattens it vertically.
 */
export function blobOutline(rand: Random, radius: number, options: { sides?: number; squash?: number; jitter?: [number, number] } = {}): Point[] {
  const sides = options.sides ?? 9 + Math.floor(rand() * 4);
  const squash = options.squash ?? range(rand, 0.7, 0.9);
  const [lo, hi] = options.jitter ?? [0.82, 1.08];
  const spin = rand() * Math.PI * 2;
  return Array.from({ length: sides }, (_, i) => {
    const a = spin + (i / sides) * Math.PI * 2;
    const k = radius * range(rand, lo, hi);
    return { x: Math.cos(a) * k, y: Math.sin(a) * k * squash };
  });
}
