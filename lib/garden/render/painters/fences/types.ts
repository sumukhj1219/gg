import type { Fence, FenceStyle } from "../../../types";
import type { Ctx } from "../../types";

/** Draws all fences of one style. Register new styles in `index.ts`. */
export interface FencePainter {
  style: FenceStyle;
  paint(ctx: Ctx, fences: Fence[]): void;
}
