import { cacheLife, cacheTag } from "next/cache";
import { GitHubContributionSource } from "./github-contribution-source";
import type { ContributionSource } from "./contribution-source";

const source: ContributionSource = new GitHubContributionSource();

// GitHub usernames are case-insensitive, so every casing shares one cache entry.
// The calendar is returned under the name as the caller typed it.
export async function getContributionCalendar(username: string) {
  const calendar = await fetchCachedCalendar(username.toLowerCase());
  return calendar && { ...calendar, username };
}

// Shared across all server instances (Vercel Runtime Cache in production),
// so each username hits GitHub at most about once per cache lifetime.
async function fetchCachedCalendar(login: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`contributions:${login}`);

  return source.fetchCalendar(login);
}
