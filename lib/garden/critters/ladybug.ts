import type { Ctx } from "../render/types";
import { inside, pointIn, rand, turnToward } from "./math";
import type { Critter, CritterWorld, Vec } from "./types";

/** Wanders slowly across the bed, pausing now and then. */
export class Ladybug implements Critter {
  readonly layer = 1;
  leaving = false;
  done = false;

  private readonly pos: Vec;
  private heading = Math.random() * Math.PI * 2;
  private turn = 0;
  private walkLeft = rand(1, 4);
  private pauseLeft = 0;
  private gait = 0;
  private alpha = 0;
  private readonly speed = rand(5, 9);
  private readonly r = rand(2.8, 3.4);
  private readonly spots = Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({
    x: rand(0.25, 0.65),
    y: rand(-0.5, 0.55),
  }));

  constructor(world: CritterWorld) {
    this.pos = pointIn(world.bed, 14);
  }

  depart() {
    this.leaving = true;
  }

  update(dt: number, world: CritterWorld) {
    this.alpha = Math.max(0, Math.min(1, this.alpha + (this.leaving ? -dt * 2.5 : dt * 1.5)));
    if (this.leaving && this.alpha === 0) this.done = true;

    if (this.pauseLeft > 0) {
      this.pauseLeft -= dt;
      return;
    }
    this.walkLeft -= dt;
    if (this.walkLeft <= 0) {
      this.pauseLeft = rand(0.6, 2.5);
      this.walkLeft = rand(1.5, 5);
    }

    this.turn += (Math.random() - 0.5) * dt * 6;
    this.turn *= 0.96;
    this.heading += this.turn * dt;

    // Turn back toward the middle near the edges of the bed.
    if (!inside({ ...world.bed, x: world.bed.x + 12, y: world.bed.y + 12, width: world.bed.width - 24, height: world.bed.height - 24 }, this.pos)) {
      const cx = world.bed.x + world.bed.width / 2;
      const cy = world.bed.y + world.bed.height / 2;
      this.heading = turnToward(this.heading, Math.atan2(cy - this.pos.y, cx - this.pos.x), dt * 2.5);
    }

    this.gait += dt * 22;
    this.pos.x += Math.cos(this.heading) * this.speed * dt;
    this.pos.y += Math.sin(this.heading) * this.speed * dt;
  }

  drawShadow(ctx: Ctx) {
    ctx.globalAlpha = this.alpha * 0.4;
    ctx.fillStyle = "#0c0804";
    ctx.beginPath();
    ctx.ellipse(this.pos.x + 0.7, this.pos.y + 1.1, this.r * 1.1, this.r * 0.95, this.heading, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  draw(ctx: Ctx) {
    const r = this.r;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.heading + Math.PI / 2);

    // Legs
    const walking = this.pauseLeft <= 0;
    ctx.strokeStyle = "#151210";
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const swing = walking ? Math.sin(this.gait + i * 2 + (side > 0 ? Math.PI : 0)) * 0.35 : 0;
        const y = (i - 1) * r * 0.55;
        ctx.moveTo(side * r * 0.6, y);
        ctx.lineTo(side * r * 1.35, y + (i - 1) * r * 0.35 + swing);
      }
    }
    ctx.stroke();

    // Head
    ctx.fillStyle = "#151210";
    ctx.beginPath();
    ctx.arc(0, -r * 0.85, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4efe6";
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 1.05, r * 0.12, 0, Math.PI * 2);
    ctx.arc(r * 0.22, -r * 1.05, r * 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Shell with highlight
    const shell = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 0, 0, 0, r * 1.1);
    shell.addColorStop(0, "#ff7a5a");
    shell.addColorStop(0.6, "#df3a24");
    shell.addColorStop(1, "#9e2213");
    ctx.fillStyle = shell;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.95, r, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1a1310";
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(0, r);
    ctx.stroke();

    ctx.fillStyle = "#1a1310";
    for (const spot of this.spots) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * spot.x * r, spot.y * r, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
