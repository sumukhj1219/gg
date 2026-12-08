"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { growTotal, prefersReducedMotion } from "@/lib/garden/animation/timing";
import { CritterSystem } from "@/lib/garden/critters/critter-system";
import type { GardenScene } from "@/lib/garden/types";
import { msUntilIntroReveal } from "@/lib/intro";

interface Props {
  scene: GardenScene;
  pending: boolean;
  /** The element the garden canvas is drawn in (its top-left = garden origin). */
  anchorRef: RefObject<HTMLElement | null>;
}

/**
 * Transparent canvas over and around the garden where butterflies, bees
 * and ladybugs live. It ignores the pointer, so the garden stays hoverable.
 */
export function CritterLayer({ scene, pending, anchorRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
      return { offsetX: a.left - o.left, offsetY: a.top - o.top, width: o.width, height: o.height, ratio };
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
  }, [anchorRef]);

  // Visitors show up once the garden is mostly grown.
  const arrive = useEffectEvent((delay: number) => {
    if (!pending && scene.plants.length) systemRef.current?.arrive(scene, delay + growTotal * 0.6);
  });

  // New garden: current visitors leave, new ones come.
  useEffect(() => {
    systemRef.current?.depart();
    arrive(msUntilIntroReveal());
  }, [scene]);

  // Loading: everyone leaves. Loaded: they come back.
  useEffect(() => {
    if (pending) systemRef.current?.depart();
    else arrive(0);
  }, [pending]);

  // The wrapper sets the area; the canvas fills it at 100%. (A canvas sized
  // only by insets takes its intrinsic size, and resizing it would loop.)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-28 -bottom-4">
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
