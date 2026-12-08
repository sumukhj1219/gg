import type { ContributionCalendar } from "@/lib/contributions/types";

/** Outcome of looking up a garden; serializable across server and client. */
export type GardenResult =
  | { status: "ok"; username: string; calendar: ContributionCalendar }
  | { status: "not-found"; username: string }
  | { status: "invalid"; username: string }
  | { status: "error"; username: string };
