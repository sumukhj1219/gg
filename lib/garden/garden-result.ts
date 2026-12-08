import type { ContributionCalendar } from "@/lib/contributions/types";

export type GardenResult =
  | { status: "ok"; username: string; calendar: ContributionCalendar }
  | { status: "not-found"; username: string }
  | { status: "invalid"; username: string }
  | { status: "error"; username: string };
