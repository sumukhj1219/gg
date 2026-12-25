import type { Ctx } from "../render/types";
import type { LightBulb } from "../types";
import type { Critter } from "./types";

const STAMP_PX = 64;
const GLOW_REACH = 4.5;

function createGlow(color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STAMP_PX;
  const ctx = canvas.getContext("2d")!;
  const c = STAMP_PX / 2;
  const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.16, color);
  gradient.addColorStop(0.4, `${color}66`);
  gradient.addColorStop(1, `${color}00`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAMP_PX, STAMP_PX);
  return canvas;
}

/** The twinkle over the painted bulbs; it comes and goes with the critters. */
export class FairyLights implements Critter {
  readonly layer = 0;
  leaving = false;
  done = false;

  private time = 0;
  private alpha = 0;
  private readonly bulbs: { bulb: LightBulb; glow: HTMLCanvasElement; phase: number; speed: number }[];

  constructor(lights: readonly LightBulb[]) {
    const glows = new Map([...new Set(lights.map((l) => l.color))].map((color) => [color, createGlow(color)]));
    this.bulbs = lights.map((bulb) => ({
      bulb,
      glow: glows.get(bulb.color)!,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 1.6,
    }));
  }

  depart() {
    this.leaving = true;
  }

  update(dt: number) {
    this.time += dt;
    this.alpha = Math.max(0, Math.min(1, this.alpha + (this.leaving ? -dt * 3 : dt * 1.2)));
    if (this.leaving && this.alpha === 0) this.done = true;
  }

  drawShadow() {}

  draw(ctx: Ctx) {
    ctx.save();
    for (const { bulb, glow, phase, speed } of this.bulbs) {
      const twinkle = 0.5 + 0.5 * Math.sin(this.time * speed + phase);
      const reach = bulb.r * GLOW_REACH * (0.75 + 0.25 * twinkle);
      ctx.globalAlpha = this.alpha * (0.15 + 0.75 * twinkle);
      ctx.drawImage(glow, bulb.x - reach, bulb.y - reach, reach * 2, reach * 2);
    }
    ctx.restore();
  }
}
