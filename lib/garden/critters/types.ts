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

export interface CritterWorld {
  bed: Rect;
  roam: Rect;
  perches: Vec[];
}

export interface Critter {
  readonly layer: number;
  readonly done: boolean;
  readonly leaving: boolean;
  update(dt: number, world: CritterWorld): void;
  drawShadow(ctx: Ctx): void;
  draw(ctx: Ctx): void;
  depart(world: CritterWorld): void;
}
