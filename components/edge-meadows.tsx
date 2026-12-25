"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useChristmas } from "@/lib/christmas/use-christmas";
import { layoutMeadows, type PlacedPatch } from "@/lib/garden/layout-meadows";
import { getPatchPainter } from "@/lib/garden/render/patch-painter";
import { msUntilIntroReveal } from "@/lib/intro";
import { createRandom } from "@/lib/random";

const BLOOM_AFTER_REVEAL_MS = 160;
const BLOOM_STAGGER_MS = 70;

function Patch({ patch, index }: { patch: PlacedPatch; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let alive = true;
    const ratio = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    getPatchPainter().paint(patch.spec, ratio).then((image) => {
      if (!alive) return;
      canvas.width = Math.ceil(patch.spec.width * ratio);
      canvas.height = Math.ceil(patch.spec.height * ratio);
      canvas.getContext("2d")?.drawImage(image, 0, 0);
      if (image instanceof ImageBitmap) image.close();
      const wrapper = canvas.parentElement;
      if (wrapper && !wrapper.classList.contains("intro-bloom")) {
        wrapper.style.animationDelay = `${msUntilIntroReveal() + BLOOM_AFTER_REVEAL_MS + index * BLOOM_STAGGER_MS}ms`;
        wrapper.classList.add("intro-bloom");
      }
      wrapper?.classList.remove("opacity-0");
    });
    return () => {
      alive = false;
    };
  }, [patch, index]);

  return (
    <div
      className="absolute opacity-0"
      style={{ left: patch.left, top: patch.top, width: patch.spec.width, height: patch.spec.height, transformOrigin: patch.origin }}
    >
      <canvas ref={ref} className="block size-full" />
    </div>
  );
}

let seed: number | null = null;
const sessionSeed = () => (seed ??= Math.floor(Math.random() * 2 ** 31));

/**
 * Viewport size as an external store. Height-only changes (mobile toolbars
 * showing and hiding) are ignored, and resizes are debounced.
 */
const viewport = {
  value: "",
  read() {
    return `${window.innerWidth}x${window.innerHeight}`;
  },
  subscribe(notify: () => void) {
    let timer = 0;
    const onResize = () => {
      const width = viewport.value.split("x")[0];
      if (String(window.innerWidth) === width) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        viewport.value = viewport.read();
        notify();
      }, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  },
  snapshot() {
    return (viewport.value ||= viewport.read());
  },
};

export function EdgeMeadows() {
  const size = useSyncExternalStore(viewport.subscribe, viewport.snapshot, () => null);

  const snowy = useChristmas();

  const patches = useMemo(() => {
    if (!size) return [];
    const [w, h] = size.split("x").map(Number);
    const placed = layoutMeadows(createRandom(sessionSeed()), w, h);
    return snowy ? placed.map((p) => ({ ...p, spec: { ...p.spec, snowy } })) : placed;
  }, [size, snowy]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">
      {patches.map((patch, i) => (
        <Patch key={`${size}-${patch.key}`} patch={patch} index={i} />
      ))}
    </div>
  );
}
