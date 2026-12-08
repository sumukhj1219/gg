import type { Layer } from "./types";

/** Creates an offscreen canvas whose context draws in CSS pixels. */
export function createLayer(width: number, height: number, ratio: number): Layer {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width * ratio));
  canvas.height = Math.max(1, Math.ceil(height * ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not supported.");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { canvas, ctx };
}
