import { composeFrame, stampSprite, type SpriteFrame } from "../render/compositor";
import { createLayer } from "../render/layers";
import type { Ctx, GardenLayers, Layer, Sprite } from "../render/types";
import { clamp01, easeInCubic, easeOutBack } from "./easing";
import { SparkleField } from "./sparkles";
import { growTiming, sinkTiming } from "./timing";

type Phase = "hidden" | "entering" | "shown" | "exiting";

/**
 * Drives the garden canvas: plants sprout in a left-to-right wave with
 * silver sparkles, or sink back into the soil. Only runs a frame loop
 * while something is moving.
 *
 * Plants that finish sprouting are baked into one bitmap, so each frame
 * only redraws the cells still in motion.
 */
export class GardenAnimator {
  private layers: GardenLayers | null = null;
  private phase: Phase = "hidden";
  private startedAt = 0;
  private lastTick = 0;
  private delays = new Map<Sprite, number>();
  private enterDelay = 0;
  private sprouted = new Set<Sprite>();
  private baked: Layer | null = null;
  private bakedSprites = new Set<Sprite>();
  private readonly sparkles = new SparkleField();
  private raf = 0;

  constructor(
    private readonly ctx: Ctx,
    private readonly reducedMotion = false,
  ) {}

  /** Swaps in a newly rendered garden; plants start hidden (bare soil). */
  setLayers(layers: GardenLayers) {
    this.layers = layers;
    const { width, height } = this.ctx.canvas;
    this.baked = createLayer(width / layers.ratio, height / layers.ratio, layers.ratio);
    this.bakedSprites.clear();
    this.phase = "hidden";
    this.sparkles.clear();
    this.draw(performance.now());
  }

  /** Grows the plants left to right. No-op if already growing or grown. */
  enter(delay = 0) {
    const layers = this.layers;
    if (!layers || this.phase === "entering" || this.phase === "shown") return;
    if (this.reducedMotion) return this.settle("shown");

    const cols = Math.max(1, ...layers.sprites.map((s) => s.col + 1));
    this.delays = new Map(
      layers.sprites.map((s) => [
        s,
        delay +
          (s.col / cols) * growTiming.sweep +
          (s.row + 1) * growTiming.rowStagger +
          Math.random() * growTiming.jitter,
      ]),
    );
    this.sprouted.clear();
    this.clearBaked();
    this.enterDelay = delay;
    this.start("entering");
  }

  /** Sinks the plants back into the soil. */
  exit() {
    const layers = this.layers;
    if (!layers || this.phase === "hidden" || this.phase === "exiting") return;
    if (this.reducedMotion) return this.settle("hidden");

    this.delays = new Map(layers.sprites.map((s) => [s, Math.random() * sinkTiming.jitter]));
    this.clearBaked();
    this.start("exiting");
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private settle(phase: Phase) {
    this.phase = phase;
    if (phase === "shown") this.bakeAll();
    this.draw(performance.now());
  }

  private clearBaked() {
    const baked = this.baked;
    if (!baked) return;
    baked.ctx.setTransform(1, 0, 0, 1, 0, 0);
    baked.ctx.clearRect(0, 0, baked.canvas.width, baked.canvas.height);
    this.bakedSprites.clear();
  }

  private bake(sprite: Sprite) {
    if (!this.baked || !this.layers || this.bakedSprites.has(sprite)) return;
    stampSprite(this.baked.ctx, sprite, this.layers.ratio);
    this.bakedSprites.add(sprite);
  }

  /** Re-bakes every plant in depth order (fixes overlaps baked mid-wave). */
  private bakeAll() {
    this.clearBaked();
    for (const sprite of this.layers?.sprites ?? []) this.bake(sprite);
  }

  private start(phase: Phase) {
    this.phase = phase;
    this.startedAt = this.lastTick = performance.now();
    if (this.raf) return;
    const tick = (now: number) => {
      this.raf = 0;
      if (this.draw(now)) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** Fences fade in early in the growth and out with the sinking. */
  private structureAlpha(elapsed: number) {
    switch (this.phase) {
      case "shown":
        return 1;
      case "hidden":
        return 0;
      case "entering":
        return clamp01((elapsed - this.enterDelay - 150) / 500);
      case "exiting":
        return 1 - easeInCubic(clamp01(elapsed / sinkTiming.duration));
    }
  }

  /** Draws one frame; returns whether another frame is needed. */
  private draw(now: number): boolean {
    const layers = this.layers;
    if (!layers) return false;

    const dt = Math.min(0.05, Math.max(0, (now - this.lastTick) / 1000));
    this.lastTick = now;
    const elapsed = now - this.startedAt;
    let moving = false;

    const frameOf = (sprite: Sprite): SpriteFrame | null => {
      const delay = this.delays.get(sprite) ?? 0;
      switch (this.phase) {
        case "shown":
        case "hidden":
          return null; // shown plants are all baked
        case "entering": {
          if (this.bakedSprites.has(sprite)) return null;
          const t = (elapsed - delay) / growTiming.sprout;
          if (t < 1) moving = true;
          if (t <= 0) return null;
          if (t >= 1) {
            this.bake(sprite);
            return null;
          }
          if (!this.sprouted.has(sprite)) {
            this.sprouted.add(sprite);
            this.sparkles.burst(sprite.cx, sprite.cy, 1 + Math.round(Math.random() * 2), 28);
          }
          const p = clamp01(t);
          return { scale: 0.2 + 0.8 * easeOutBack(p), alpha: Math.min(1, p * 2.2) };
        }
        case "exiting": {
          const t = (elapsed - delay) / sinkTiming.duration;
          if (t < 1) moving = true;
          if (t >= 1) return null;
          const e = easeInCubic(clamp01(t));
          return { scale: 1 - 0.65 * e, alpha: 1 - e, dy: e * 2 };
        }
      }
    };

    const showBaked = this.phase === "entering" || this.phase === "shown";
    composeFrame(this.ctx, layers, frameOf, this.structureAlpha(elapsed), showBaked ? this.baked?.canvas : null);
    this.sparkles.update(dt);
    this.sparkles.draw(this.ctx, layers.ratio);

    if (!moving && this.phase === "entering") {
      this.phase = "shown";
      this.bakeAll();
    }
    if (!moving && this.phase === "exiting") this.phase = "hidden";
    return moving || this.sparkles.active;
  }
}
