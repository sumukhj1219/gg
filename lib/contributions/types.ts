/** GitHub's five intensity buckets (0 = none, 4 = most). */
export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  /** ISO date, e.g. "2026-03-14". */
  date: string;
  count: number;
  level: ContributionLevel;
  /** Column in the calendar grid (week index). */
  week: number;
  /** Row in the calendar grid (0 = Sunday). */
  weekday: number;
}

export interface ContributionCalendar {
  username: string;
  total: number;
  /** Number of week columns in the grid. */
  weeks: number;
  days: ContributionDay[];
}
