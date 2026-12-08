import type { PatchSpec } from "../compose-patch";
import { createLayer } from "./layers";
import { paintMeadowPatch } from "./meadow-patch";

export interface PatchPaintRequest {
  id: number;
  spec: PatchSpec;
  ratio: number;
}

export interface PatchPaintReply {
  id: number;
  bitmap: ImageBitmap;
}

export interface PatchPainter {
  paint(spec: PatchSpec, ratio: number): Promise<CanvasImageSource>;
  destroy(): void;
}

function createWorker(): Worker | null {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
  try {
    return new Worker(new URL("./meadow-patch.worker.ts", import.meta.url), { type: "module" });
  } catch {
    return null;
  }
}

export function createPatchPainter(): PatchPainter {
  const worker = createWorker();
  const waiting = new Map<number, (bitmap: ImageBitmap) => void>();
  let nextId = 0;

  worker?.addEventListener("message", ({ data }: MessageEvent<PatchPaintReply>) => {
    waiting.get(data.id)?.(data.bitmap);
    waiting.delete(data.id);
  });

  return {
    paint(spec, ratio) {
      if (worker) {
        const id = nextId++;
        return new Promise((resolve) => {
          waiting.set(id, resolve);
          worker.postMessage({ id, spec, ratio } satisfies PatchPaintRequest);
        });
      }
      return new Promise((resolve) => {
        const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
        idle(() => {
          const layer = createLayer(spec.width, spec.height, ratio);
          paintMeadowPatch(layer.ctx, spec, ratio);
          resolve(layer.canvas);
        });
      });
    },
    destroy() {
      worker?.terminate();
      waiting.clear();
    },
  };
}

let shared: PatchPainter | null = null;

export function getPatchPainter(): PatchPainter {
  return (shared ??= createPatchPainter());
}
