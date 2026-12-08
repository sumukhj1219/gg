import type { Ctx } from "../render/types";
import { pickOne, pointIn, rand, turnToward } from "./math";
import type { Critter, CritterWorld, Vec } from "./types";

/** Zips from flower to flower and hovers over each for a moment. */
export class Bee implements Critter {
  readonly layer = 2;
  leaving = false;
  done = false;

  private readonly pos: Vec;
  private target: Vec;
  private hoverLeft = 0;
  private heading = Math.random() * Math.PI * 2;
  private time = Math.random() * 10;
  private alpha = 0;
  private readonly speed = rand(70, 95);
  private readonly size = rand(2.6, 3.2);

  constructor(world: CritterWorld) {
    this.pos = pointIn(world.bed, 10);
    this.target = this.nextFlower(world);
  }

  private nextFlower(world: CritterWorld): Vec {
    if (!world.perches.length) return pointIn(world.bed, 10);
    // Prefer nearby flowers, like a real forager.
    const near = world.perches.filter((p) => Math.hypot(p.x - this.pos.x, p.y - this.pos.y) < 140);
    return pickOne(near.length > 1 ? near : world.perches);
  }

  depart() {
    this.leaving = true;
  }

  update(dt: number, world: CritterWorld) {
    this.time += dt;
    this.alpha = Math.max(0, Math.min(1, this.alpha + (this.leaving ? -dt * 2.5 : dt * 1.5)));
    if (this.leaving && this.alpha === 0) this.done = true;

    if (this.hoverLeft > 0) {
      this.hoverLeft -= dt;
      if (this.hoverLeft <= 0) this.target = this.nextFlower(world);
      return;
    }

    const dx = this.target.x - this.pos.x;
    const dy = this.target.y - this.pos.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 2) {
      this.hoverLeft = rand(0.8, 2.4);
      return;
    }
    this.heading = turnToward(this.heading, Math.atan2(dy, dx), dt * 10);
    const step = Math.min(dist, this.speed * Math.min(1, 0.3 + dist / 30) * dt);
    this.pos.x += Math.cos(this.heading) * step;
    this.pos.y += Math.sin(this.heading) * step;
  }

  /** Small figure-eight while hovering. */
  private get jitter(): Vec {
    return { x: Math.sin(this.time * 7) * 1.4, y: Math.sin(this.time * 14) * 0.9 - 2.5 };
  }

  drawShadow(ctx: Ctx) {
    ctx.globalAlpha = this.alpha * 0.18;
    ctx.fillStyle = "#0c0804";
    ctx.beginPath();
    ctx.ellipse(this.pos.x + 3, this.pos.y + 4, this.size * 1.3, this.size * 0.9, this.heading, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  draw(ctx: Ctx) {
    const s = this.size;
    const j = this.jitter;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.pos.x + j.x, this.pos.y + j.y);
    ctx.rotate(this.heading + Math.PI / 2);

    // Blurred, flickering wings
    const beat = 0.7 + 0.3 * Math.abs(Math.sin(this.time * 90));
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * s * 0.95, -s * 0.15, s * 0.95 * beat, s * 0.5, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Striped body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.62, s * 1.05, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#f1c232";
    ctx.fillRect(-s, -s, s * 2, s * 2.4);
    ctx.fillStyle = "#1d1712";
    ctx.fillRect(-s, s * 0.05, s * 2, s * 0.3);
    ctx.fillRect(-s, s * 0.6, s * 2, s * 0.3);
    ctx.restore();

    ctx.fillStyle = "#1d1712";
    ctx.beginPath();
    ctx.arc(0, -s * 0.85, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
