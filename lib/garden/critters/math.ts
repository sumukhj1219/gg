import type { Rect, Vec } from "./types";

export const rand = (min: number, max: number) => min + Math.random() * (max - min);
export const pickOne = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export function pointIn(r: Rect, inset = 0): Vec {
  return { x: rand(r.x + inset, r.x + r.width - inset), y: rand(r.y + inset, r.y + r.height - inset) };
}

export function inside(r: Rect, p: Vec, margin = 0) {
  return p.x >= r.x - margin && p.x <= r.x + r.width + margin && p.y >= r.y - margin && p.y <= r.y + r.height + margin;
}

/** Shortest signed difference between two angles. */
export function angleDelta(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function turnToward(current: number, target: number, maxStep: number) {
  const d = angleDelta(current, target);
  return current + Math.max(-maxStep, Math.min(maxStep, d));
}

/** A point just outside the roam area, on the side nearest to `p`. */
export function exitPoint(roam: Rect, p: Vec): Vec {
  const left = p.x - roam.x < roam.x + roam.width - p.x;
  return { x: left ? roam.x - 80 : roam.x + roam.width + 80, y: p.y + rand(-60, 20) };
}
