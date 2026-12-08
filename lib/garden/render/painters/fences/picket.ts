import { createRandom, pick, range } from "@/lib/random";
import { light } from "../../palette";
import type { FencePainter } from "./types";

const PAINT = ["#ece6d8", "#e2dac8", "#d7ceba", "#c9bfa9"];

/** Weathered picket fence: a thin rail with uneven, sometimes leaning pickets. */
export const picketFencePainter: FencePainter = {
  style: "picket",
  paint(ctx, fences) {
    for (const fence of fences) {
      const rand = createRandom(fence.seed);
      const { posts, gaps } = fence;

      ctx.lineCap = "round";
      ctx.strokeStyle = "#8a7a64";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < posts.length - 1; i++) {
        if (gaps[i]) continue;
        ctx.moveTo(posts[i].x, posts[i].y);
        ctx.lineTo(posts[i + 1].x, posts[i + 1].y);
      }
      ctx.stroke();

      for (const p of posts) {
        const angle = Math.atan2(p.ny, p.nx) + p.lean * 0.35;
        const w = range(rand, 0.95, 1.25);
        const h = range(rand, 2.2, 3);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.fillStyle = "rgba(12, 7, 3, 0.35)";
        ctx.fillRect(-h + light.shadowX * 1.4, -w + light.shadowY * 1.4, h * 2, w * 2);
        ctx.fillStyle = pick(rand, PAINT);
        ctx.fillRect(-h, -w, h * 2, w * 2);
        // Pointed tip toward the outside of the enclosure
        ctx.beginPath();
        ctx.moveTo(h, -w);
        ctx.lineTo(h + w * 1.1, 0);
        ctx.lineTo(h, w);
        ctx.fill();
        ctx.restore();
      }
    }
  },
};
