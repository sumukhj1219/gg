import {
  ContributionSourceError,
  type ContributionSource,
} from "./contribution-source";
import { parseGitHubContributionsHtml } from "./github-html-parser";

/**
 * Reads the public contributions calendar GitHub renders on profiles.
 * Needs no token, so it works for any public user out of the box.
 */
export class GitHubContributionSource implements ContributionSource {
  constructor(private readonly baseUrl = "https://github.com") {}

  async fetchCalendar(username: string) {
    const url = `${this.baseUrl}/users/${encodeURIComponent(username)}/contributions`;

    let response: Response;
    try {
      response = await fetch(url, { headers: { Accept: "text/html" } });
    } catch (cause) {
      throw new ContributionSourceError("Could not reach GitHub.", { cause });
    }

    if (response.status === 404) return null;
    if (!response.ok) {
      throw new ContributionSourceError(
        `GitHub responded with ${response.status}.`,
      );
    }

    return parseGitHubContributionsHtml(username, await response.text());
  }
}
