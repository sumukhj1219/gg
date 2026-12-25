import type { Ctx } from "@/lib/garden/render/types";
import { Garland } from "./garland";

interface Flake {
  x: number;
  y: number;
  r: number;
  fall: number;
  sway: number;
  phase: number;
}

const AREA_PER_FLAKE = 11_000;
const MAX_FLAKES = 170;
const STAMP_PX = 32;
const FADE_IN_SECONDS = 2;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function createFlakeStamp(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STAMP_PX;
  const ctx = canvas.getContext("2d")!;
  const c = STAMP_PX / 2;
  const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.55, "rgba(255, 255, 255, 0.9)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAMP_PX, STAMP_PX);
  return canvas;
}

export class SnowSky {
  private flakes: Flake[] = [];
  private readonly stamp = createFlakeStamp();
  private readonly garland = new Garland();
  private width = 0;
  private height = 0;
  private ratio = 1;
  private raf = 0;
  private last = 0;
  private time = 0;

  constructor(private readonly ctx: Ctx) {}

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.ctx.canvas.width = Math.round(width * ratio);
    this.ctx.canvas.height = Math.round(height * ratio);
    this.garland.layout(width);
    const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
    this.flakes = Array.from({ length: count }, (_, i) => this.flakes[i] ?? this.createFlake());
  }

  start() {
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      this.draw(dt);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
  }

  /** Only the lights, without motion. */
  drawStill() {
    this.clear();
    this.garland.draw(this.ctx, 0);
  }

  private createFlake(): Flake {
    // Bigger flakes are closer, so they fall faster.
    const depth = Math.random() ** 2;
    return {
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.3 + depth * 2.6,
      fall: 24 + depth * 38,
      sway: between(6, 20),
      phase: Math.random() * Math.PI * 2,
    };
  }

  private clear() {
    const { ctx, ratio } = this;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
  }

  private draw(dt: number) {
    const { ctx } = this;
    this.clear();

    ctx.globalAlpha = Math.min(1, this.time / FADE_IN_SECONDS);
    this.garland.draw(ctx, this.time);
    for (const f of this.flakes) {
      f.y += f.fall * dt;
      f.x += Math.sin(this.time * 0.7 + f.phase) * f.sway * dt;
      if (f.y > this.height + f.r) {
        f.y = -f.r;
        f.x = Math.random() * this.width;
      }
      ctx.drawImage(this.stamp, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    ctx.globalAlpha = 1;
  }
}
