/** Deterministic PRNG utilities so a user's garden looks the same every visit. */

export type Random = () => number;

/** 32-bit FNV-1a string hash. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32: small, fast, good enough for procedural art. */
export function createRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const range = (rand: Random, min: number, max: number) =>
  min + rand() * (max - min);

export const chance = (rand: Random, probability: number) =>
  rand() < probability;

export function pick<T>(rand: Random, items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)];
}

/** Integer count from a fractional expectation, e.g. 1.4 → 1 or 2. */
export function count(rand: Random, expected: number): number {
  const whole = Math.floor(expected);
  return whole + (rand() < expected - whole ? 1 : 0);
}
