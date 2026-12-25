import { range, type Random } from "@/lib/random";
import type { Lobe, PatchSpec } from "./compose-patch";

export type Edge = "top" | "bottom" | "left" | "right";

export interface PlacedPatch {
  key: string;
  left: number;
  top: number;
  origin: string;
  spec: PatchSpec;
}

const seedOf = (rand: Random) => Math.floor(rand() * 2 ** 31);

function corner(rand: Random, base: number, right: boolean, bottom: boolean, view: { w: number; h: number }): PlacedPatch {
  const size = base * range(rand, 0.65, 1.05);
  const width = size * range(rand, 1, 1.6);
  const height = size * range(rand, 0.9, 1.45);
  const ax = right ? width : 0;
  const ay = bottom ? height : 0;
  const sx = right ? -1 : 1;
  const sy = bottom ? -1 : 1;

  const lobes: Lobe[] = [
    { x: ax + sx * range(rand, 0, 0.12) * width, y: ay + sy * range(rand, 0, 0.12) * height, rx: width * range(rand, 0.42, 0.7), ry: height * range(rand, 0.42, 0.7) },
  ];
  for (let i = 0, n = 1 + Math.floor(rand() * 3); i < n; i++) {
    lobes.push({ x: ax + sx * width * range(rand, 0.35, 0.8), y: ay + sy * height * range(rand, 0, 0.15), rx: width * range(rand, 0.14, 0.3), ry: height * range(rand, 0.16, 0.34) });
  }
  for (let i = 0, n = 1 + Math.floor(rand() * 3); i < n; i++) {
    lobes.push({ x: ax + sx * width * range(rand, 0, 0.15), y: ay + sy * height * range(rand, 0.35, 0.8), rx: width * range(rand, 0.14, 0.3), ry: height * range(rand, 0.16, 0.34) });
  }
  if (rand() < 0.6) {
    lobes.push({ x: ax + sx * width * range(rand, 0.3, 0.55), y: ay + sy * height * range(rand, 0.3, 0.55), rx: width * range(rand, 0.12, 0.22), ry: height * range(rand, 0.12, 0.22) });
  }

  return {
    key: `${bottom ? "bottom" : "top"}-${right ? "right" : "left"}`,
    left: right ? view.w - width : 0,
    top: bottom ? view.h - height : 0,
    origin: `${right ? "100%" : "0%"} ${bottom ? "100%" : "0%"}`,
    spec: { width, height, lobes, seed: seedOf(rand) },
  };
}

function edgeTuft(rand: Random, base: number, edge: Edge, at: number, view: { w: number; h: number }, key: string): PlacedPatch {
  const along = base * range(rand, 0.55, 1);
  const depth = base * range(rand, 0.28, 0.45);
  const horizontal = edge === "top" || edge === "bottom";
  const width = horizontal ? along : depth;
  const height = horizontal ? depth : along;

  const lobes: Lobe[] = [];
  for (let i = 0, n = 2 + Math.floor(rand() * 3); i < n; i++) {
    const t = range(rand, 0.25, 0.75);
    const reach = range(rand, 0.55, 1);
    const a = along * range(rand, 0.16, 0.3);
    const d = depth * reach;
    if (horizontal) lobes.push({ x: width * t, y: edge === "top" ? 0 : height, rx: a, ry: d });
    else lobes.push({ x: edge === "left" ? 0 : width, y: height * t, rx: d, ry: a });
  }

  const left = horizontal ? at - width / 2 : edge === "left" ? 0 : view.w - width;
  const top = horizontal ? (edge === "top" ? 0 : view.h - height) : at - height / 2;
  const origin = { top: "50% 0%", bottom: "50% 100%", left: "0% 50%", right: "100% 50%" }[edge];
  return { key, left, top, origin, spec: { width, height, lobes, seed: seedOf(rand) } };
}

function edgeTufts(rand: Random, base: number, edge: Edge, view: { w: number; h: number }, start: number, end: number): PlacedPatch[] {
  const free = end - start;
  const slots = Math.floor(free / (base * 1.25));
  if (slots < 1) return [];

  const count = Math.max(1, Math.min(3, Math.round(slots * range(rand, 0.35, 0.7))));
  const chosen = new Set<number>();
  while (chosen.size < count) chosen.add(Math.floor(rand() * slots));

  return [...chosen].map((slot) => {
    const at = start + (slot + 0.5 + range(rand, -0.2, 0.2)) * (free / slots);
    return edgeTuft(rand, base, edge, at, view, `${edge}-${slot}`);
  });
}

export function layoutMeadows(rand: Random, w: number, h: number): PlacedPatch[] {
  const view = { w, h };
  const phone = w < 640;
  const base = phone ? w * 0.2 : Math.max(120, Math.min(290, Math.min(w, h) * 0.3));

  const [tl, tr, bl, br] = [
    corner(rand, base, false, false, view),
    corner(rand, base, true, false, view),
    corner(rand, base, false, true, view),
    corner(rand, base, true, true, view),
  ];
  const gap = base * 0.25;
  const { width: tlw, height: tlh } = tl.spec;
  const { width: trw, height: trh } = tr.spec;
  const { width: blw, height: blh } = bl.spec;
  const { width: brw, height: brh } = br.spec;

  const patches = [tl, tr, bl, br];
  // Corners alone frame a phone; tufts would crowd the text.
  if (phone) return patches;
  patches.push(
    ...edgeTufts(rand, base, "top", view, tlw + gap, w - trw - gap),
    ...edgeTufts(rand, base, "bottom", view, blw + gap, w - brw - gap),
  );
  if (w >= 768) {
    patches.push(
      ...edgeTufts(rand, base, "left", view, tlh + gap, h - blh - gap),
      ...edgeTufts(rand, base, "right", view, trh + gap, h - brh - gap),
    );
  }
  return patches;
}
