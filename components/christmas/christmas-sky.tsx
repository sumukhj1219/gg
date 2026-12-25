"use client";

import { useEffect, useRef } from "react";
import { SnowSky } from "@/lib/christmas/snow-sky";
import { useChristmas } from "@/lib/christmas/use-christmas";
import { prefersReducedMotion } from "@/lib/garden/animation/timing";

/** Winter page colors, a string of lights, and falling snow. */
export function ChristmasSky() {
  const christmas = useChristmas();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!christmas) return;
    document.documentElement.dataset.season = "christmas";
    return () => {
      delete document.documentElement.dataset.season;
    };
  }, [christmas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sky = new SnowSky(ctx);
    const still = prefersReducedMotion();
    const resize = () => {
      sky.resize(canvas.clientWidth, canvas.clientHeight, Math.min(2, window.devicePixelRatio || 1));
      if (still) sky.drawStill();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!still) sky.start();
    return () => {
      observer.disconnect();
      sky.stop();
    };
  }, [christmas]);

  if (!christmas) return null;
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-20 size-full" />;
}
