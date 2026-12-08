import type { GardenScene } from "../types";
import type { Ctx } from "../render/types";
import { perchesOf, spawnCritters } from "./spawn";
import type { Critter, CritterWorld, Rect } from "./types";

/** Where the overlay canvas sits relative to the garden, in CSS px. */
export interface Viewport {
  /** Garden origin inside the overlay. */
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  ratio: number;
}

/** How far around the bed flyers may wander. */
const ROAM = { x: 140, top: 110, bottom: 70 };

type Spawner = (scene: GardenScene, world: CritterWorld) => Critter[];

/**
 * Runs the critters on an overlay canvas that is larger than the garden,
 * so flyers can leave the bed. Owns its own frame loop.
 */
export class CritterSystem {
  private critters: Critter[] = [];
  private queued: { scene: GardenScene; at: number } | null = null;
  private bed: Rect | null = null;
  private perches: CritterWorld["perches"] = [];
  private raf = 0;
  /** Whether the canvas still shows something that needs clearing. */
  private dirty = false;
  private last = 0;
  private active = true;

  constructor(
    private readonly ctx: Ctx,
    private readonly viewport: () => Viewport | null,
    private readonly spawn: Spawner = spawnCritters,
  ) {}

  /** Brings a fresh set of visitors after `delayMs`, unless some are here or on their way. */
  arrive(scene: GardenScene, delayMs: number) {
    if (this.queued || this.critters.some((c) => !c.leaving)) return;
    this.bed = scene.geometry.slab;
    this.perches = perchesOf(scene);
    this.queued = { scene, at: performance.now() + delayMs };
    this.run();
  }

  /** Sends everyone away (flyers leave, crawlers fade). */
  depart() {
    this.queued = null;
    const world = this.world();
    if (world) for (const c of this.critters) c.depart(world);
    this.run();
  }

  /** Pause while off-screen. */
  setActive(active: boolean) {
    this.active = active;
    if (active) this.run();
    else this.stop();
  }

  destroy() {
    this.stop();
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private run() {
    if (this.raf || !this.active) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = 0;
      if (this.frame(now)) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private world(view = this.viewport()): CritterWorld | null {
    if (!view || !this.bed) return null;
    const bed = this.bed;
    // Overlay bounds in garden coordinates, limited to a band around the bed.
    const left = Math.max(-view.offsetX + 8, bed.x - ROAM.x);
    const top = Math.max(-view.offsetY + 8, bed.y - ROAM.top);
    const right = Math.min(view.width - view.offsetX - 8, bed.x + bed.width + ROAM.x);
    const bottom = Math.min(view.height - view.offsetY - 8, bed.y + bed.height + ROAM.bottom);
    return { bed, perches: this.perches, roam: { x: left, y: top, width: right - left, height: bottom - top } };
  }

  private frame(now: number): boolean {
    const view = this.viewport();
    const world = this.world(view);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!view || !world) return this.critters.length > 0 || this.queued !== null;

    if (this.queued && now >= this.queued.at) {
      this.critters.push(...this.spawn(this.queued.scene, world));
      this.critters.sort((a, b) => a.layer - b.layer);
      this.queued = null;
    }

    for (const c of this.critters) c.update(dt, world);
    this.critters = this.critters.filter((c) => !c.done);

    const { ctx } = this;
    if (!this.critters.length && !this.dirty) return this.queued !== null;
    this.dirty = this.critters.length > 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(view.ratio, 0, 0, view.ratio, view.ratio * view.offsetX, view.ratio * view.offsetY);
    for (const c of this.critters) c.drawShadow(ctx);
    for (const c of this.critters) c.draw(ctx);

    return this.critters.length > 0 || this.queued !== null;
  }
}
