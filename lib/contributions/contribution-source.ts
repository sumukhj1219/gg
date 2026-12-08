import type { ContributionCalendar } from "./types";

/**
 * Abstraction over where contribution data comes from. Add new providers
 * (GitHub GraphQL, GitLab, fixtures for tests…) by implementing this.
 */
export interface ContributionSource {
  /** Resolves to `null` when the user does not exist. */
  fetchCalendar(username: string): Promise<ContributionCalendar | null>;
}

export class ContributionSourceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "ContributionSourceError";
  }
}
