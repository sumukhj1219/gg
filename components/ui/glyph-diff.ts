export interface Glyph {
  id: number;
  char: string;
  exiting: boolean;
}

export function diffGlyphs(glyphs: readonly Glyph[], next: string, nextId: () => number): Glyph[] {
  const live = glyphs.filter((g) => !g.exiting);

  let prefix = 0;
  while (prefix < live.length && prefix < next.length && live[prefix].char === next[prefix]) prefix++;

  let suffix = 0;
  while (
    suffix < live.length - prefix &&
    suffix < next.length - prefix &&
    live[live.length - 1 - suffix].char === next[next.length - 1 - suffix]
  ) suffix++;

  const removed = new Set(live.slice(prefix, live.length - suffix).map((g) => g.id));
  const inserted: Glyph[] = [...next.slice(prefix, next.length - suffix)].map((char) => ({
    id: nextId(),
    char,
    exiting: false,
  }));

  const anchor = prefix > 0 ? live[prefix - 1] : undefined;
  const result: Glyph[] = anchor ? [] : [...inserted];
  for (const glyph of glyphs) {
    result.push(removed.has(glyph.id) ? { ...glyph, exiting: true } : glyph);
    if (glyph === anchor) result.push(...inserted);
  }
  return result;
}
