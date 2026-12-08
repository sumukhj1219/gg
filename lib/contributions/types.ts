export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
  week: number;
  weekday: number;
}

export interface ContributionCalendar {
  username: string;
  total: number;
  weeks: number;
  days: ContributionDay[];
}
