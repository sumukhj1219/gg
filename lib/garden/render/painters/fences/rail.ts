import { createRandom, range } from "@/lib/random";
import { light } from "../../palette";
import type { FencePainter } from "./types";

const WOOD = { rail: "#7a5534", railLight: "#a77d51", post: "#5e4029", postTop: "#9b7249", grain: "#4a3220" };

/** Rustic post-and-rail: chunky posts, crooked rails, missing sections. */
export const railFencePainter: FencePainter = {
  style: "rail",
  paint(ctx, fences) {
    ctx.lineCap = "round";
    for (const fence of fences) {
      const rand = createRandom(fence.seed);
      const { posts, gaps } = fence;
      const bends = posts.map(() => range(rand, -0.9, 0.9));
      const broken = posts.map(() => rand() < 0.08); // half-length stub

      const rails = (dx: number, dy: number, color: string, width: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = 0; i < posts.length - 1; i++) {
          if (gaps[i]) continue;
          const a = posts[i];
          const b = posts[i + 1];
          const end = broken[i] ? 0.55 : 1;
          const mx = (a.x + b.x) / 2 + a.nx * bends[i];
          const my = (a.y + b.y) / 2 + a.ny * bends[i];
          ctx.moveTo(a.x + dx, a.y + dy);
          if (end < 1) ctx.lineTo(a.x + (b.x - a.x) * end + dx, a.y + (b.y - a.y) * end + dy);
          else ctx.quadraticCurveTo(mx + dx, my + dy, b.x + dx, b.y + dy);
        }
        ctx.stroke();
      };

      rails(light.shadowX * 1.5, light.shadowY * 1.8, "rgba(12, 7, 3, 0.45)", 2.3);
      rails(0, 0, WOOD.rail, 2);
      rails(-0.45, -0.45, WOOD.railLight, 0.6);

      for (const p of posts) {
        const s = range(rand, 2, 2.7);
        const ox = p.lean * 0.8;
        const oy = -Math.abs(p.lean) * 0.6;
        ctx.fillStyle = "rgba(12, 7, 3, 0.45)";
        ctx.fillRect(p.x - s + light.shadowX * 1.8, p.y - s + light.shadowY * 2.2, s * 2, s * 2);
        ctx.fillStyle = WOOD.post;
        ctx.fillRect(p.x - s + ox, p.y - s + oy, s * 2, s * 2);
        ctx.fillStyle = WOOD.postTop;
        ctx.fillRect(p.x - s + ox, p.y - s + oy, s * 2 - 0.6, s * 2 - 0.6);
        ctx.strokeStyle = WOOD.grain;
        ctx.lineWidth = 0.25;
        ctx.beginPath();
        ctx.arc(p.x + ox - 0.2, p.y + oy - 0.2, s * 0.45, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  },
};
