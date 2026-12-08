import { cacheLife, cacheTag } from "next/cache";
import { GitHubContributionSource } from "./github-contribution-source";
import type { ContributionSource } from "./contribution-source";

const source: ContributionSource = new GitHubContributionSource();

export async function getContributionCalendar(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`contributions:${username.toLowerCase()}`);

  return source.fetchCalendar(username);
}
