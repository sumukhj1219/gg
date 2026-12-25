import type { Ctx } from "@/lib/garden/render/types";
import { createRandom, range } from "@/lib/random";

interface Glass {
  deep: string;
  body: string;
  bright: string;
  /** "r, g, b" of the light it casts. */
  glow: string;
}

const GLASS: readonly Glass[] = [
  { deep: "#6d0a0a", body: "#d3201a", bright: "#ff8a6b", glow: "255, 62, 40" },
  { deep: "#8a4a00", body: "#f0a01e", bright: "#fff0b0", glow: "255, 184, 60" },
  { deep: "#04401f", body: "#13914a", bright: "#9df5b4", glow: "44, 200, 105" },
  { deep: "#0a2470", body: "#2461dc", bright: "#a9d2ff", glow: "62, 132, 255" },
  { deep: "#7a2a00", body: "#ec6a16", bright: "#ffd09a", glow: "255, 128, 40" },
];

const CABLE = "#17382a";
const CABLE_LIGHT = "#3f7359";

/** Sprites are painted large, then scaled down to stay crisp. */
const SPRITE = { width: 56, height: 56, scale: 4, top: 14 };
const GLASS_CENTER = 13.5;

function createSprite(paint: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE.width * SPRITE.scale;
  canvas.height = SPRITE.height * SPRITE.scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SPRITE.scale, SPRITE.scale);
  // The origin is where the socket meets the cable.
  ctx.translate(SPRITE.width / 2, SPRITE.top);
  paint(ctx);
  return canvas;
}

/** The classic strawberry-shaped bulb: round shoulders, soft pointed tip. */
function glassPath() {
  return new Path2D("M-2.2 5.6 C-4.8 7.2 -5.3 10.4 -4.6 13.2 C-3.8 16.6 -1.6 19.4 0 21.4 C1.6 19.4 3.8 16.6 4.6 13.2 C5.3 10.4 4.8 7.2 2.2 5.6 Z");
}

function paintGlass(ctx: Ctx, { deep, body, bright, glow }: Glass, lit: boolean) {
  const glass = glassPath();
  if (lit) {
    const halo = ctx.createRadialGradient(0, GLASS_CENTER, 2, 0, GLASS_CENTER, 26);
    halo.addColorStop(0, `rgba(${glow}, 0.6)`);
    halo.addColorStop(0.3, `rgba(${glow}, 0.26)`);
    halo.addColorStop(0.65, `rgba(${glow}, 0.07)`);
    halo.addColorStop(1, `rgba(${glow}, 0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(-26, GLASS_CENTER - 26, 52, 52);
  }

  // Colored glass is darkest at the rim, where you look through more of it.
  const shade = ctx.createRadialGradient(-0.6, 11.5, 0.4, 0, 12.5, 9);
  shade.addColorStop(0, lit ? "#fffaf0" : body);
  shade.addColorStop(lit ? 0.22 : 0.4, lit ? bright : body);
  shade.addColorStop(lit ? 0.62 : 0.6, body);
  shade.addColorStop(1, deep);
  ctx.fillStyle = shade;
  ctx.fill(glass);

  ctx.save();
  ctx.clip(glass);
  // Light bouncing back inside the right edge.
  ctx.strokeStyle = `rgba(255, 255, 255, ${lit ? 0.35 : 0.2})`;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(3.6, 9);
  ctx.quadraticCurveTo(4.3, 13, 1.6, 17.6);
  ctx.stroke();
  // The sky reflected on the left shoulder.
  ctx.fillStyle = `rgba(255, 255, 255, ${lit ? 0.8 : 0.6})`;
  ctx.beginPath();
  ctx.ellipse(-2.5, 9.6, 0.75, 2.3, 0.22, 0, Math.PI * 2);
  ctx.ellipse(-2.3, 13.6, 0.4, 0.7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = deep;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 0.35;
  ctx.stroke(glass);
  ctx.globalAlpha = 1;
}

/** The ribbed plastic holder that clips each bulb to the cable. */
function paintSocket(ctx: Ctx) {
  const plastic = ctx.createLinearGradient(-3, 0, 3, 0);
  plastic.addColorStop(0, "#10291e");
  plastic.addColorStop(0.3, "#3c6b54");
  plastic.addColorStop(0.55, "#1f4635");
  plastic.addColorStop(1, "#0a1c14");
  ctx.fillStyle = plastic;
  ctx.beginPath();
  ctx.roundRect(-2, -1.6, 4, 3, 1);
  ctx.roundRect(-2.8, 0.6, 5.6, 5.8, 0.9);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  for (const y of [2.1, 3.5, 4.9]) {
    ctx.moveTo(-2.8, y);
    ctx.lineTo(2.8, y);
  }
  ctx.stroke();
}

interface Swag {
  x: number;
  span: number;
  sag: number;
  phase: number;
}

interface Bulb {
  swag: Swag;
  t: number;
  color: number;
  tilt: number;
  size: number;
  phase: number;
  /** Most bulbs burn steadily; a few slowly fade out and back. */
  blinks: boolean;
}

/** A string of glass Christmas lights hung along the top of the page. */
export class Garland {
  private readonly lit = GLASS.map((g) => createSprite((ctx) => paintGlass(ctx, g, true)));
  private readonly unlit = GLASS.map((g) => createSprite((ctx) => paintGlass(ctx, g, false)));
  private readonly socket = createSprite(paintSocket);
  private swags: Swag[] = [];
  private bulbs: Bulb[] = [];
  private scale = 1;

  /** Hangs the string: every swag and bulb is a little different. */
  layout(width: number) {
    const rand = createRandom(0x11647);
    const phone = width < 640;
    this.scale = phone ? 0.72 : 1;
    const count = Math.max(2, Math.round(width / (phone ? 170 : 270)));
    const weights = Array.from({ length: count }, () => range(rand, 0.82, 1.18));
    const total = weights.reduce((sum, w) => sum + w, 0);

    let x = 0;
    this.swags = weights.map((w) => {
      const span = (w / total) * width;
      const swag = { x, span, sag: span * range(rand, 0.1, 0.135), phase: rand() * Math.PI * 2 };
      x += span;
      return swag;
    });

    const spacing = phone ? 27 : 36;
    let color = 0;
    this.bulbs = this.swags.flatMap((swag) => {
      const n = Math.max(3, Math.round(swag.span / spacing));
      return Array.from({ length: n }, (_, i) => ({
        swag,
        t: (i + 0.5 + range(rand, -0.08, 0.08)) / n,
        color: color++ % GLASS.length,
        tilt: range(rand, -0.16, 0.16),
        size: range(rand, 0.94, 1.06),
        phase: rand() * Math.PI * 2,
        blinks: rand() < 0.22,
      }));
    });
  }

  private pointOn({ x, span, sag, phase }: Swag, t: number, time: number) {
    // Pinned at both ends, so the middle moves the most in the breeze.
    const slack = 4 * t * (1 - t);
    return { x: x + t * span + Math.sin(time * 0.8 + phase) * 1.8 * slack, y: -2 + sag * slack };
  }

  private traceCable(ctx: Ctx, time: number, dx = 0, dy = 0) {
    ctx.beginPath();
    for (const swag of this.swags) {
      for (let i = 0; i <= 24; i++) {
        const p = this.pointOn(swag, i / 24, time);
        ctx.lineTo(p.x + dx, p.y + dy);
      }
    }
  }

  draw(ctx: Ctx, time: number) {
    ctx.save();
    ctx.lineJoin = "round";

    this.traceCable(ctx, time, 2, 5);
    ctx.strokeStyle = "rgba(40, 60, 90, 0.12)";
    ctx.lineWidth = 2.4 * this.scale;
    ctx.stroke();

    // Two twisted strands: a dark cable with dashes of light along it.
    this.traceCable(ctx, time);
    ctx.strokeStyle = CABLE;
    ctx.lineWidth = 2.2 * this.scale;
    ctx.stroke();
    ctx.strokeStyle = CABLE_LIGHT;
    ctx.lineWidth = 0.8 * this.scale;
    ctx.setLineDash([2.6, 2.6]);
    ctx.stroke();
    ctx.setLineDash([]);

    const alpha = ctx.globalAlpha;
    for (const b of this.bulbs) {
      const p = this.pointOn(b.swag, b.t, time);
      const k = b.size * this.scale;
      const wave = 0.5 + 0.5 * Math.sin(time * (b.blinks ? 1.1 : 0.7) + b.phase);
      const level = b.blinks ? wave * wave * (3 - 2 * wave) : 0.86 + 0.14 * wave;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(b.tilt + Math.sin(time * 1.3 + b.phase) * 0.045);
      ctx.scale(k, k);
      const stamp = (sprite: HTMLCanvasElement) =>
        ctx.drawImage(sprite, -SPRITE.width / 2, -SPRITE.top, SPRITE.width, SPRITE.height);
      stamp(this.unlit[b.color]);
      ctx.globalAlpha = alpha * level;
      stamp(this.lit[b.color]);
      ctx.globalAlpha = alpha;
      stamp(this.socket);
      ctx.restore();
    }
    ctx.restore();
  }
}
