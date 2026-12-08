/** Motion timings shared by the canvas and the UI around it (ms). */
export const growTiming = {
  /** Time for the growth wave to sweep from the first week to the last. */
  sweep: 1200,
  /** Time each cell takes to sprout. Shorter = fewer cells moving per frame. */
  sprout: 520,
  rowStagger: 25,
  jitter: 120,
};

export const sinkTiming = {
  duration: 450,
  jitter: 250,
};

/** Rough length of the whole growth sequence, for syncing the counter. */
export const growTotal = growTiming.sweep + growTiming.sprout + growTiming.rowStagger * 8 + growTiming.jitter;
export const sinkTotal = sinkTiming.duration + sinkTiming.jitter;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
