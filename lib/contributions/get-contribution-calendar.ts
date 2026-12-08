import { cacheLife, cacheTag } from "next/cache";
import { GitHubContributionSource } from "./github-contribution-source";
import type { ContributionSource } from "./contribution-source";

const source: ContributionSource = new GitHubContributionSource();

/**
 * Cached entry point the UI uses. Swap `source` to change providers
 * without touching any component.
 */
export async function getContributionCalendar(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`contributions:${username.toLowerCase()}`);

  return source.fetchCalendar(username);
}
