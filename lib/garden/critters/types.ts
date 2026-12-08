import type { Ctx } from "../render/types";

export interface Vec {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What critters know about their surroundings, in garden coordinates. */
export interface CritterWorld {
  /** The planted bed (where crawlers live). */
  bed: Rect;
  /** Where flyers may wander, including space around the bed. */
  roam: Rect;
  /** Flowers and shrubs to land on or visit. */
  perches: Vec[];
}

/** Anything that lives on the garden overlay. */
export interface Critter {
  /** Higher draws later (flyers above crawlers). */
  readonly layer: number;
  /** True once it has left and can be removed. */
  readonly done: boolean;
  /** True after `depart` was called. */
  readonly leaving: boolean;
  update(dt: number, world: CritterWorld): void;
  drawShadow(ctx: Ctx): void;
  draw(ctx: Ctx): void;
  depart(world: CritterWorld): void;
}
