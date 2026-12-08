import { prefersReducedMotion } from "@/lib/garden/animation/timing";

/** Gap between the input rising and the garden rising (matches page.tsx). */
const GARDEN_STAGGER_MS = 140;

export function msUntilIntroReveal(): number {
  if (typeof window === "undefined" || prefersReducedMotion()) return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--intro-rest");
  const introRest = parseFloat(raw) || 0;
  return Math.max(0, introRest + GARDEN_STAGGER_MS - performance.now());
}
