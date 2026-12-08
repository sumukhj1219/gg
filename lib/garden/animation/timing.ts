export const growTiming = {
  sweep: 1200,
  sprout: 520,
  rowStagger: 25,
  jitter: 120,
};

export const sinkTiming = {
  duration: 450,
  jitter: 250,
};

export const growTotal = growTiming.sweep + growTiming.sprout + growTiming.rowStagger * 8 + growTiming.jitter;
export const sinkTotal = sinkTiming.duration + sinkTiming.jitter;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
