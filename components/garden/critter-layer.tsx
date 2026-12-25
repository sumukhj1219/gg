"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { growTotal, prefersReducedMotion } from "@/lib/garden/animation/timing";
import { CritterSystem } from "@/lib/garden/critters/critter-system";
import type { GardenScene } from "@/lib/garden/types";
import { msUntilIntroReveal } from "@/lib/intro";

interface Props {
  scene: GardenScene;
  pending: boolean;
  anchorRef: RefObject<HTMLElement | null>;
}

export function CritterLayer({ scene, pending, anchorRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bedWidth = scene.geometry.canvas.width;
  const systemRef = useRef<CritterSystem | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || prefersReducedMotion()) return;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
    };
    resize();

    const system = new CritterSystem(ctx, () => {
      const anchor = anchorRef.current;
      if (!anchor) return null;
      const a = anchor.getBoundingClientRect();
      const o = canvas.getBoundingClientRect();
      // In bed units, so critters shrink along with the bed on small screens.
      const scale = a.width / bedWidth || 1;
      return {
        offsetX: (a.left - o.left) / scale,
        offsetY: (a.top - o.top) / scale,
        width: o.width / scale,
        height: o.height / scale,
        ratio: ratio * scale,
      };
    });
    systemRef.current = system;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => system.setActive(entry.isIntersecting));
    visibility.observe(canvas);

    return () => {
      resizeObserver.disconnect();
      visibility.disconnect();
      system.destroy();
      systemRef.current = null;
    };
  }, [anchorRef, bedWidth]);

  const arrive = useEffectEvent((delay: number) => {
    if (!pending && scene.plants.length) systemRef.current?.arrive(scene, delay + growTotal * 0.6);
  });

  useEffect(() => {
    systemRef.current?.depart();
    arrive(msUntilIntroReveal());
  }, [scene]);

  useEffect(() => {
    if (pending) systemRef.current?.depart();
    else arrive(0);
  }, [pending]);

  // The wrapper sets the area; the canvas fills it at 100%. (A canvas sized
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-28 -bottom-4">
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
