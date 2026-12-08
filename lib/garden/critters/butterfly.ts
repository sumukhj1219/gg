import type { Ctx } from "../render/types";
import { exitPoint, inside, pickOne, pointIn, rand, turnToward } from "./math";
import type { Critter, CritterWorld, Vec } from "./types";

interface Wings {
  fill: string;
  tip: string;
  edge: string;
}

const PALETTES: readonly Wings[] = [
  { fill: "#f7f4ea", tip: "#3b3936", edge: "#cbc5b5" }, // white
  { fill: "#f4d64e", tip: "#d98f1c", edge: "#c39f2a" }, // sulphur
  { fill: "#ef8f2f", tip: "#1f1a17", edge: "#2b1e15" }, // orange
  { fill: "#93b6ee", tip: "#2f4d86", edge: "#5a76a6" }, // blue
];

type State = "flying" | "resting";

/**
 * Flutters between random spots and flowers, sometimes outside the bed,
 * landing now and then with slowly opening wings.
 */
export class Butterfly implements Critter {
  readonly layer = 3;
  leaving = false;
  done = false;

  private pos: Vec;
  private vel: Vec = { x: 0, y: 0 };
  private target: Vec;
  private perched = false;
  private state: State = "flying";
  private restLeft = 0;
  private heading = 0;
  private flap = Math.random() * Math.PI * 2;
  private time = Math.random() * 10;
  private readonly speed = rand(38, 58);
  private readonly size = rand(7, 9.5);
  private readonly wings = pickOne(PALETTES);

  constructor(world: CritterWorld) {
    // Fly in from the side.
    const fromLeft = Math.random() < 0.5;
    this.pos = {
      x: fromLeft ? world.roam.x - 30 : world.roam.x + world.roam.width + 30,
      y: rand(world.roam.y, world.roam.y + world.roam.height),
    };
    this.target = this.chooseTarget(world);
  }

  private chooseTarget(world: CritterWorld): Vec {
    this.perched = world.perches.length > 0 && Math.random() < 0.45;
    return this.perched ? pickOne(world.perches) : pointIn(world.roam, 10);
  }

  depart(world: CritterWorld) {
    if (this.leaving) return;
    this.leaving = true;
    this.state = "flying";
    this.perched = false;
    this.target = exitPoint(world.roam, this.pos);
  }

  update(dt: number, world: CritterWorld) {
    this.time += dt;

    if (this.state === "resting") {
      this.flap += dt * 3;
      this.restLeft -= dt;
      if (this.restLeft <= 0) {
        this.state = "flying";
        this.target = this.chooseTarget(world);
      }
      return;
    }

    this.flap += dt * 26;
    const dx = this.target.x - this.pos.x;
    const dy = this.target.y - this.pos.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = this.leaving ? this.speed * 1.8 : this.speed * Math.min(1, 0.35 + dist / 40);

    this.vel.x += ((dx / dist) * speed - this.vel.x) * Math.min(1, dt * 2);
    this.vel.y += ((dy / dist) * speed - this.vel.y) * Math.min(1, dt * 2);

    // Erratic flutter sideways to the direction of travel.
    const sway = Math.sin(this.time * 4.3) * 14 + Math.sin(this.time * 9.1) * 6;
    this.pos.x += (this.vel.x + (-this.vel.y / (speed || 1)) * sway) * dt;
    this.pos.y += (this.vel.y + (this.vel.x / (speed || 1)) * sway) * dt;
    this.heading = turnToward(this.heading, Math.atan2(this.vel.y, this.vel.x), dt * 6);

    if (this.leaving) {
      if (!inside(world.roam, this.pos, 60)) this.done = true;
    } else if (dist < 4) {
      if (this.perched) {
        this.state = "resting";
        this.restLeft = rand(1.8, 5);
        this.vel = { x: 0, y: 0 };
      } else {
        this.target = this.chooseTarget(world);
      }
    }
  }

  private get altitude() {
    return this.state === "flying" ? 1 : 0;
  }

  drawShadow(ctx: Ctx) {
    const a = this.altitude;
    const open = this.wingOpen();
    ctx.globalAlpha = a ? 0.07 : 0.2;
    ctx.fillStyle = "#140c06";
    ctx.beginPath();
    ctx.ellipse(this.pos.x + 2 + a * 6, this.pos.y + 3 + a * 9, this.size * (0.5 + open), this.size * 0.8, this.heading, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** 1 = wings flat open (seen from above), small = folded up. */
  private wingOpen() {
    return this.state === "flying"
      ? 0.18 + 0.82 * Math.abs(Math.cos(this.flap))
      : 0.55 + 0.45 * Math.abs(Math.cos(this.flap));
  }

  draw(ctx: Ctx) {
    const s = this.size;
    const bob = this.altitude * Math.sin(this.time * 5) * 1.2;
    const open = this.wingOpen();

    ctx.save();
    ctx.translate(this.pos.x, this.pos.y + bob);
    ctx.rotate(this.heading + Math.PI / 2); // local -y = forward

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * open, 1);

      // Forewing
      ctx.beginPath();
      ctx.moveTo(0, -0.6);
      ctx.bezierCurveTo(s * 0.5, -s * 1.25, s * 1.25, -s * 1.15, s * 1.05, -s * 0.2);
      ctx.bezierCurveTo(s * 0.8, s * 0.05, s * 0.3, s * 0.1, 0, s * 0.15);
      ctx.closePath();
      ctx.fillStyle = this.wings.fill;
      ctx.fill();
      ctx.lineWidth = 0.35;
      ctx.strokeStyle = this.wings.edge;
      ctx.stroke();

      // Tip marking
      ctx.fillStyle = this.wings.tip;
      ctx.beginPath();
      ctx.ellipse(s * 0.88, -s * 0.62, s * 0.24, s * 0.16, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Hindwing
      ctx.beginPath();
      ctx.moveTo(0, s * 0.1);
      ctx.bezierCurveTo(s * 0.75, s * 0.05, s * 0.95, s * 0.55, s * 0.55, s * 0.95);
      ctx.bezierCurveTo(s * 0.35, s * 1.15, s * 0.1, s * 0.9, 0, s * 0.7);
      ctx.closePath();
      ctx.fillStyle = this.wings.fill;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Body, head, antennae
    ctx.fillStyle = "#2a2420";
    ctx.beginPath();
    ctx.ellipse(0, s * 0.15, s * 0.11, s * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.52, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2a2420";
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(-0.2, -s * 0.6);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.95, -s * 0.32, -s * 1.12);
    ctx.moveTo(0.2, -s * 0.6);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.95, s * 0.32, -s * 1.12);
    ctx.stroke();

    ctx.restore();
  }
}
