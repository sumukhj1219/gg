import type { Ctx } from "../render/types";
import { exitPoint, pickOne, pointIn, rand, turnToward } from "./math";
import type { Critter, CritterWorld, Vec } from "./types";

const HOP_SECONDS = 0.24;
const HOP_LENGTH = 7;

/** A robin that hops across the snow, pecks, and flies off when it's time. */
export class Robin implements Critter {
  readonly layer = 1;
  leaving = false;
  done = false;

  private readonly pos: Vec;
  private target: Vec;
  private heading = Math.random() * Math.PI * 2;
  private alpha = 0;
  private hop = 0;
  private restLeft = rand(0.2, 2);
  private time = Math.random() * 10;
  private readonly size = rand(3.6, 4.3);

  constructor(world: CritterWorld) {
    this.pos = pointIn(world.bed, 16);
    this.target = this.nextTarget(world);
  }

  private nextTarget(world: CritterWorld): Vec {
    const near = world.perches.filter((p) => Math.hypot(p.x - this.pos.x, p.y - this.pos.y) < 90);
    return near.length > 1 && Math.random() < 0.6 ? pickOne(near) : pointIn(world.bed, 16);
  }

  depart(world: CritterWorld) {
    this.leaving = true;
    this.target = exitPoint(world.roam, this.pos);
  }

  update(dt: number, world: CritterWorld) {
    this.time += dt;
    this.alpha = Math.max(0, Math.min(1, this.alpha + (this.leaving ? -dt * 1.4 : dt * 1.5)));
    if (this.leaving && this.alpha === 0) this.done = true;

    const dx = this.target.x - this.pos.x;
    const dy = this.target.y - this.pos.y;
    const facing = Math.atan2(dy, dx);

    if (this.leaving) {
      this.heading = turnToward(this.heading, facing, dt * 12);
      this.pos.x += Math.cos(this.heading) * 260 * dt;
      this.pos.y += Math.sin(this.heading) * 260 * dt;
      return;
    }
    if (this.restLeft > 0) {
      this.restLeft -= dt;
      return;
    }
    if (Math.hypot(dx, dy) < HOP_LENGTH) {
      this.target = this.nextTarget(world);
      this.restLeft = rand(1.2, 3.5);
      return;
    }

    this.heading = turnToward(this.heading, facing, dt * 9);
    this.pos.x += (Math.cos(this.heading) * HOP_LENGTH * dt) / HOP_SECONDS;
    this.pos.y += (Math.sin(this.heading) * HOP_LENGTH * dt) / HOP_SECONDS;
    this.hop += dt / HOP_SECONDS;
    if (this.hop >= 1) {
      this.hop = 0;
      this.restLeft = Math.random() < 0.2 ? rand(0.5, 1.6) : 0.07;
    }
  }

  private get lift() {
    return this.leaving ? 6 : Math.sin(this.hop * Math.PI) * 2.6;
  }

  drawShadow(ctx: Ctx) {
    const s = this.size;
    ctx.globalAlpha = this.alpha * 0.35;
    ctx.fillStyle = "#0a0e18";
    ctx.beginPath();
    ctx.ellipse(this.pos.x + 1 + this.lift * 0.5, this.pos.y + 1.6 + this.lift * 0.6, s * 1.15, s * 0.8, this.heading, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  draw(ctx: Ctx) {
    const s = this.size;
    const oval = (x: number, y: number, rx: number, ry: number, rotation = 0) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
      ctx.fill();
    };

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.pos.x, this.pos.y - this.lift);
    ctx.rotate(this.heading);

    ctx.fillStyle = "#5b4634";
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.25);
    ctx.lineTo(-s * 1.9, -s * 0.4);
    ctx.lineTo(-s * 1.9, s * 0.4);
    ctx.lineTo(-s * 0.7, s * 0.25);
    ctx.fill();

    ctx.fillStyle = "#e2571f";
    oval(s * 0.45, 0, s * 0.75, s * 0.82);
    ctx.fillStyle = "#7d6248";
    oval(-s * 0.15, 0, s * 1.05, s * 0.68);

    const flap = this.leaving ? 0.9 + 0.7 * Math.sin(this.time * 40) : 0;
    ctx.fillStyle = "#5b4634";
    for (const side of [-1, 1]) {
      oval(-s * 0.3, side * s * (0.55 + flap * 0.5), s * 0.85, s * (0.26 + flap * 0.4), side * 0.12);
    }

    // While resting, the head bobs forward now and then to peck.
    const peck = this.restLeft > 0.3 ? Math.max(0, Math.sin(this.time * 7)) ** 6 * s * 0.3 : 0;
    ctx.fillStyle = "#e2a03a";
    ctx.beginPath();
    ctx.moveTo(s * 1.2 + peck, -s * 0.17);
    ctx.lineTo(s * 1.75 + peck, 0);
    ctx.lineTo(s * 1.2 + peck, s * 0.17);
    ctx.fill();
    ctx.fillStyle = "#e2571f";
    oval(s * 0.85 + peck, 0, s * 0.52, s * 0.52);
    ctx.fillStyle = "#7d6248";
    oval(s * 0.7 + peck, 0, s * 0.42, s * 0.42);
    ctx.fillStyle = "#17110d";
    for (const side of [-1, 1]) oval(s * 0.98 + peck, side * s * 0.3, s * 0.1, s * 0.1);
    ctx.restore();
  }
}
