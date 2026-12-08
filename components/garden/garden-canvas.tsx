"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { ContributionCalendar, ContributionDay } from "@/lib/contributions/types";
import { composeScene } from "@/lib/garden/compose-scene";
import { cellAt } from "@/lib/garden/geometry";
import { createDefaultRenderer } from "@/lib/garden/render";
import { DayTooltip } from "./day-tooltip";

/** Render at ≥2× so foliage stays crisp even on standard-density screens. */
const pixelRatio = () => Math.min(3, Math.max(2, window.devicePixelRatio || 1));

interface Hover {
  day: ContributionDay;
  x: number;
  y: number;
}

export function GardenCanvas({ calendar }: { calendar: ContributionCalendar }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);

  const scene = useMemo(() => composeScene(calendar), [calendar]);
  const dayAt = useMemo(
    () => new Map(calendar.days.map((d) => [`${d.week}:${d.weekday}`, d])),
    [calendar],
  );
  const { width, height } = scene.geometry.canvas;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const ratio = pixelRatio();
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    createDefaultRenderer().render(ctx, scene);
  }, [scene, width, height]);

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cell = cellAt(scene.geometry, x, y);
    const day = cell && dayAt.get(`${cell.col}:${cell.row}`);
    setHover(day ? { day, x, y } : null);
  }

  return (
    <div className="relative" style={{ width, height }}>
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        role="img"
        aria-label={`${calendar.username}'s garden, grown from ${calendar.total} contributions`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHover(null)}
      />
      {hover && <DayTooltip day={hover.day} x={hover.x} y={hover.y} />}
    </div>
  );
}
