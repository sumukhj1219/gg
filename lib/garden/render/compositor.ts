import type { Ctx, GardenLayers, Sprite } from "./types";

/** How a sprite appears in one frame. `null` hides it. */
export interface SpriteFrame {
  scale: number;
  alpha: number;
  /** Vertical offset in CSS px (sinking). */
  dy?: number;
}

/** Draws a sprite at full size into a layer-sized canvas (for caching). */
export function stampSprite(ctx: Ctx, sprite: Sprite, ratio: number) {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.drawImage(sprite.canvas, sprite.x, sprite.y, sprite.width, sprite.height);
}

/**
 * Draws one frame: ground, settled plants (`baked`, one bitmap), animated
 * sprites, structures, lighting, then the soft edge.
 */
export function composeFrame(
  ctx: Ctx,
  layers: GardenLayers,
  frameOf: (sprite: Sprite) => SpriteFrame | null,
  structureAlpha = 1,
  baked: CanvasImageSource | null = null,
) {
  const { ratio } = layers;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.drawImage(layers.ground.canvas, 0, 0);
  if (baked) ctx.drawImage(baked, 0, 0);

  for (const sprite of layers.sprites) {
    const frame = frameOf(sprite);
    if (!frame || frame.alpha <= 0.002 || frame.scale <= 0.002) continue;
    const k = ratio * frame.scale;
    ctx.globalAlpha = Math.min(1, frame.alpha);
    ctx.setTransform(k, 0, 0, k, ratio * sprite.cx, ratio * (sprite.cy + (frame.dy ?? 0)));
    ctx.drawImage(sprite.canvas, sprite.x - sprite.cx, sprite.y - sprite.cy, sprite.width, sprite.height);
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (structureAlpha > 0.002) {
    ctx.globalAlpha = Math.min(1, structureAlpha);
    ctx.drawImage(layers.structures.canvas, 0, 0);
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(layers.overlay.canvas, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(layers.mask.canvas, 0, 0);
  ctx.restore();
}
