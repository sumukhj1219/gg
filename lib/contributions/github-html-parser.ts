import type {
  ContributionCalendar,
  ContributionDay,
  ContributionLevel,
} from "./types";

const DAY_CELL = /<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g;
const TOOLTIP = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;

function attr(tag: string, name: string): string | undefined {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
}

function toLevel(value: string | undefined): ContributionLevel {
  const n = Number(value);
  return (n >= 0 && n <= 4 ? Math.floor(n) : 0) as ContributionLevel;
}

/** "3 contributions on …" → 3, "No contributions on …" → 0 */
function parseCount(text: string): number {
  const match = /^\s*([\d,]+)\s+contribution/i.exec(text);
  return match ? Number(match[1].replace(/,/g, "")) : 0;
}

/**
 * Parses the HTML fragment served at github.com/users/:name/contributions.
 * Pure function: no I/O, easy to test against saved fixtures.
 */
export function parseGitHubContributionsHtml(
  username: string,
  html: string,
): ContributionCalendar {
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(TOOLTIP)) {
    counts.set(id, parseCount(text));
  }

  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(DAY_CELL)) {
    const id = attr(tag, "id");
    const date = attr(tag, "data-date");
    const position = id && /-(\d+)-(\d+)$/.exec(id);
    if (!id || !date || !position) continue;

    days.push({
      date,
      level: toLevel(attr(tag, "data-level")),
      count: counts.get(id) ?? 0,
      weekday: Number(position[1]),
      week: Number(position[2]),
    });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  return {
    username,
    days,
    total: days.reduce((sum, day) => sum + day.count, 0),
    weeks: days.reduce((max, day) => Math.max(max, day.week + 1), 0),
  };
}
