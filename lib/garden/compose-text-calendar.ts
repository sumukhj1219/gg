import type { ContributionCalendar, ContributionDay, ContributionLevel } from "@/lib/contributions/types";
import { createRandom, hashString } from "@/lib/random";

/** 5×7 pixel glyphs, one string per row (top to bottom). */
const GLYPHS: Record<string, readonly string[]> = {
  "0": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "4": ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"],
};

const PADDING = 1;
const GAP = 2;

/**
 * A fake contribution calendar whose busy days spell `text`, so the normal
 * garden renderer grows the text in plants. Background days get a sparse,
 * deterministic sprinkle of low levels so the bed doesn't look sterile.
 */
export function composeTextCalendar(text: string): ContributionCalendar {
  const glyphs = [...text].map((char) => GLYPHS[char]);
  const weeks = PADDING * 2 + glyphs.length * 5 + (glyphs.length - 1) * GAP;
  const ink = new Set<string>();

  glyphs.forEach((glyph, i) => {
    const left = PADDING + i * (5 + GAP);
    glyph.forEach((row, weekday) =>
      [...row].forEach((pixel, x) => pixel === "#" && ink.add(`${left + x}:${weekday}`)),
    );
  });

  const rand = createRandom(hashString(text));
  const days: ContributionDay[] = [];
  for (let week = 0; week < weeks; week++) {
    for (let weekday = 0; weekday < 7; weekday++) {
      const roll = rand();
      const level: ContributionLevel = ink.has(`${week}:${weekday}`)
        ? roll < 0.7 ? 4 : 3
        : roll < 0.12 ? 1 : 0;
      days.push({ date: `${text}-${week}-${weekday}`, count: level, level, week, weekday });
    }
  }

  return { username: text, total: 0, weeks, days };
}
