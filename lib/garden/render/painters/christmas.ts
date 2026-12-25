import { createRandom, pick, range, type Random } from "@/lib/random";
import { lobeField, type PatchSpec } from "../../compose-patch";
import { blobOutline } from "../../shape";
import type { ChristmasTree, LightBulb } from "../../types";
import { bedPath, DotBatch, ellipse, softShadow, TAU, traceBlob } from "../canvas-utils";
import { light } from "../palette";
import type { Ctx, ScenePainter } from "../types";

const SNOW = "#f7fafd";
const SNOW_SHADE = "#c3d1e0";
const NEEDLES = ["#123a22", "#1b4f2d", "#27683a", "#378048"];
const GIFTS = [
  { paper: "#c62f2b", ribbon: "#f6e3a1" },
  { paper: "#f4efe6", ribbon: "#c62f2b" },
  { paper: "#2c6fb3", ribbon: "#f4f7fb" },
  { paper: "#e0a92e", ribbon: "#8f1f1c" },
];

/** A patchy blanket: soil still shows through, and plants poke out on top. */
export const snowBedPainter: ScenePainter = {
  paint(ctx, { geometry: g, seed, christmas }) {
    if (!christmas) return;
    const grow = g.feather;
    const x = g.slab.x - grow;
    const y = g.slab.y - grow;
    const width = g.slab.width + grow * 2;
    const height = g.slab.height + grow * 2;
    const rand = createRandom(seed ^ 0x5e0f);
    ctx.clip(bedPath(g, grow));

    for (let i = 0; i < (width * height) / 210; i++) {
      const cx = range(rand, x, x + width);
      const cy = range(rand, y, y + height);
      const r = range(rand, 10, 28);
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const tone = rand() < 0.25 ? "205, 219, 233" : "244, 248, 252";
      gradient.addColorStop(0, `rgba(${tone}, 0.75)`);
      gradient.addColorStop(0.6, `rgba(${tone}, 0.5)`);
      gradient.addColorStop(1, `rgba(${tone}, 0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    const glints = new DotBatch();
    for (let i = 0; i < (width * height) / 90; i++) {
      glints.add("#ffffff", range(rand, x, x + width), range(rand, y, y + height), range(rand, 0.2, 0.55));
    }
    glints.fill(ctx);
  },
};

function snowClump(ctx: Ctx, rand: Random, x: number, y: number, radius: number) {
  const outline = blobOutline(rand, radius);
  ctx.fillStyle = SNOW_SHADE;
  traceBlob(ctx, outline, x + 0.4, y + 0.6);
  ctx.fill();
  ctx.fillStyle = SNOW;
  traceBlob(ctx, outline, x, y);
  ctx.fill();
}

function paintGift(ctx: Ctx, rand: Random, x: number, y: number) {
  const { paper, ribbon } = pick(rand, GIFTS);
  const w = range(rand, 5.5, 8);
  const h = range(rand, 5, 7);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(range(rand, -0.5, 0.5));
  ctx.fillStyle = "rgba(10, 14, 24, 0.35)";
  ctx.fillRect(-w / 2 + light.shadowX, -h / 2 + light.shadowY, w, h);
  ctx.fillStyle = paper;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-0.6, -h / 2, 1.2, h);
  ctx.fillRect(-w / 2, -0.6, w, 1.2);
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 1.1, -0.2, 1.2, 0.7, side * 0.5);
    ctx.fill();
  }
  ctx.restore();
}

function starPath(ctx: Ctx, x: number, y: number, points: number, outer: number, inner: number, spin: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = spin + (i / (points * 2)) * TAU;
    const r = i % 2 ? inner : outer;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

/** A conifer from above: stacked tiers of branches, smallest on top. */
function paintTree(ctx: Ctx, { x, y, radius: R, seed }: ChristmasTree) {
  const rand = createRandom(seed);
  softShadow(ctx, x + R * 0.3, y + R * 0.4, R * 1.5, 0.6);

  const giftSpin = range(rand, 0.2, 0.7);
  for (let i = 0; i < 3; i++) {
    const a = giftSpin + i * 0.85;
    paintGift(ctx, rand, x + Math.cos(a) * R * 1.12, y + Math.sin(a) * R * 1.12);
  }

  NEEDLES.forEach((color, tier) => {
    const r = R * (1 - tier * 0.22);
    const branches = 13 - tier * 2;
    const spin = rand() * TAU;
    ctx.fillStyle = "rgba(4, 16, 9, 0.4)";
    starPath(ctx, x + 0.7, y + 1.1, branches, r, r * 0.66, spin);
    ctx.fill();
    ctx.fillStyle = color;
    starPath(ctx, x, y, branches, r, r * 0.66, spin);
    ctx.fill();
    for (let i = 0; i < branches; i++) {
      if (rand() < 0.45) continue;
      const a = spin + (i / branches) * TAU;
      snowClump(ctx, rand, x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84, range(rand, 0.9, 1.6));
    }
  });
}

function paintTreeTopper(ctx: Ctx, { x, y, radius }: ChristmasTree) {
  const r = radius * 0.3;
  ctx.fillStyle = "rgba(4, 16, 9, 0.45)";
  starPath(ctx, x + 0.6, y + 0.9, 5, r, r * 0.45, -Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = "#ffd34d";
  starPath(ctx, x, y, 5, r, r * 0.45, -Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = "#fff3bf";
  starPath(ctx, x, y, 5, r * 0.5, r * 0.22, -Math.PI / 2);
  ctx.fill();
}

function paintBulbs(ctx: Ctx, bulbs: readonly LightBulb[]) {
  for (const b of bulbs) {
    ctx.fillStyle = "rgba(10, 14, 24, 0.4)";
    ellipse(ctx, b.x + 0.4, b.y + 0.6, b.r, b.r, 0);
    ctx.fill();
    ctx.fillStyle = b.color;
    ellipse(ctx, b.x, b.y, b.r, b.r, 0);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ellipse(ctx, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.32, b.r * 0.32, 0);
    ctx.fill();
  }
}

/** Snow caps on plants and fences, then fairy lights, then the trees. */
export const christmasDecorPainter: ScenePainter = {
  paint(ctx, { plants, fences, christmas, seed }) {
    if (!christmas) return;
    const rand = createRandom(seed ^ 0xca95);

    for (const p of plants) {
      if (p.kind === "shrub") {
        for (let i = 0; i < 3; i++) {
          snowClump(ctx, rand, p.x + range(rand, -4, 2.5) * p.size, p.y + range(rand, -4.5, 2) * p.size, range(rand, 1.6, 3.2));
        }
      } else if ((p.kind === "moss" && rand() < 0.16) || (p.kind === "rock" && rand() < 0.7)) {
        snowClump(ctx, rand, p.x + range(rand, -3, 3), p.y + range(rand, -3, 3), range(rand, 1.1, 2.5));
      }
    }
    for (const fence of fences) {
      for (const post of fence.posts) if (rand() < 0.55) snowClump(ctx, rand, post.x, post.y, range(rand, 0.9, 1.5));
    }

    paintBulbs(ctx, christmas.fenceLights);
    for (const tree of christmas.trees) paintTree(ctx, tree);
    paintBulbs(ctx, christmas.treeLights);
    for (const tree of christmas.trees) paintTreeTopper(ctx, tree);
  },
};

/** Snow and holly berries on the meadows around the page edge. */
export function paintPatchSnow(ctx: Ctx, { width, height, lobes, seed }: PatchSpec) {
  const rand = createRandom(seed ^ 0x5e0f);
  for (let i = 0; i < (width * height) / 110; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const f = lobeField(lobes, x, y);
    if (f <= 0.05) continue;
    if (rand() < 0.86) {
      snowClump(ctx, rand, x, y, range(rand, 1, 3.6));
      continue;
    }
    for (let b = 0; b < 3; b++) {
      const bx = x + range(rand, -2, 2);
      const by = y + range(rand, -2, 2);
      paintBulbs(ctx, [{ x: bx, y: by, r: 1.4, color: "#d32a24" }]);
    }
  }
}
