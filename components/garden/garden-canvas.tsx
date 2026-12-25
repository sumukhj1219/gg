"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type PointerEvent } from "react";
import type { ContributionCalendar, ContributionDay } from "@/lib/contributions/types";
import { GardenAnimator } from "@/lib/garden/animation/garden-animator";
import { prefersReducedMotion } from "@/lib/garden/animation/timing";
import { cellAt } from "@/lib/garden/geometry";
import { createDefaultRenderer } from "@/lib/garden/render";
import type { GardenScene } from "@/lib/garden/types";
import { msUntilIntroReveal } from "@/lib/intro";
import { DayTooltip } from "./day-tooltip";

const renderer = createDefaultRenderer();

const pixelRatio = () => Math.min(3, Math.max(2, window.devicePixelRatio || 1));

interface Hover {
  day: ContributionDay;
  x: number;
  y: number;
}

interface Props {
  scene: GardenScene;
  calendar?: ContributionCalendar;
  pending: boolean;
}

export function GardenCanvas({ scene, calendar, pending }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animatorRef = useRef<GardenAnimator | null>(null);
  /** True while new layers are being built; the old ones must not regrow. */
  const buildingRef = useRef(false);
  const [hover, setHover] = useState<Hover | null>(null);

  const dayAt = useMemo(
    () => new Map((calendar?.days ?? []).map((d) => [`${d.week}:${d.weekday}`, d])),
    [calendar],
  );
  const { width, height } = scene.geometry.canvas;

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const animator = new GardenAnimator(ctx, prefersReducedMotion());
    animatorRef.current = animator;
    return () => {
      animator.destroy();
      animatorRef.current = null;
    };
  }, []);

  const growIfSettled = useEffectEvent(() => {
    if (!pending) animatorRef.current?.enter(msUntilIntroReveal());
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const animator = animatorRef.current;
    if (!canvas || !animator) return;

    const controller = new AbortController();
    const ratio = pixelRatio();
    buildingRef.current = true;
    renderer.buildAsync(scene, ratio, controller.signal).then((layers) => {
      if (!layers) return;
      buildingRef.current = false;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      animator.setLayers(layers);
      growIfSettled();
    });
    return () => controller.abort();
  }, [scene, width, height]);

  useEffect(() => {
    const animator = animatorRef.current;
    if (!animator) return;
    if (pending) animator.exit();
    else if (!buildingRef.current) animator.enter();
  }, [pending]);

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    // The bed may be displayed smaller than its natural size.
    const scale = rect.width / width;
    const cell = cellAt(scene.geometry, x / scale, y / scale);
    const day = cell && dayAt.get(`${cell.col}:${cell.row}`);
    setHover(day ? { day, x, y } : null);
  }

  return (
    <div className="relative" style={{ aspectRatio: `${width} / ${height}` }}>
      <canvas
        ref={canvasRef}
        className="block size-full"
        role="img"
        aria-label={calendar ? `${calendar.username}'s garden, grown from ${calendar.total} contributions` : "Bare soil"}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHover(null)}
      />
      {hover && !pending && <DayTooltip day={hover.day} x={hover.x} y={hover.y} />}
    </div>
  );
}
