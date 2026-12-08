import type { Ctx } from "../render/types";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  phase: number;
  stamp: HTMLCanvasElement;
}

const SILVER = ["#ffffff", "#f1f4f8", "#dfe4ea", "#c7ced7", "#aeb6c1"];
/** Stamp resolution: drawn once, scaled per particle. */
const STAMP_PX = 48;
/** Half the stamp's extent in units of particle size. */
const STAMP_REACH = 2.6;

/** A soft halo plus a four-point star: a glint rather than a dot. */
function createStamp(color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STAMP_PX;
  const ctx = canvas.getContext("2d")!;
  const c = STAMP_PX / 2;
  const unit = c / STAMP_REACH;

  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(c, c, unit * 2.4, 0, Math.PI * 2);
  ctx.fill();

  const arm = unit * 2.6;
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(c, c - arm);
  ctx.quadraticCurveTo(c, c, c + arm, c);
  ctx.quadraticCurveTo(c, c, c, c + arm);
  ctx.quadraticCurveTo(c, c, c - arm, c);
  ctx.quadraticCurveTo(c, c, c, c - arm);
  ctx.fill();
  return canvas;
}

let stamps: HTMLCanvasElement[] | null = null;
const getStamps = () => (stamps ??= SILVER.map(createStamp));

/** Short-lived silver glints that drift up and twinkle. */
export class SparkleField {
  private particles: Particle[] = [];

  get active() {
    return this.particles.length > 0;
  }

  clear() {
    this.particles = [];
  }

  burst(x: number, y: number, count: number, spread: number) {
    const all = getStamps();
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 18,
        age: 0,
        life: 0.6 + Math.random() * 0.7,
        size: 0.9 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        stamp: all[Math.floor(Math.random() * all.length)],
      });
    }
  }

  update(dt: number) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy *= 0.97;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
  }

  draw(ctx: Ctx, ratio: number) {
    ctx.save();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const p of this.particles) {
      const t = p.age / p.life;
      const envelope = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      const twinkle = 0.55 + 0.45 * Math.sin(p.age * 18 + p.phase);
      const alpha = Math.max(0, envelope * twinkle);
      if (alpha < 0.01) continue;
      const half = p.size * STAMP_REACH;
      ctx.globalAlpha = alpha;
      ctx.drawImage(p.stamp, p.x - half, p.y - half, half * 2, half * 2);
    }
    ctx.restore();
  }
}
