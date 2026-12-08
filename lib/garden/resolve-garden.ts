import { siteConfig } from "@/lib/config";
import { getContributionCalendar, isValidUsername, normalizeUsername } from "@/lib/contributions";
import type { GardenResult } from "./garden-result";

/** Server-side: turns raw user input into a garden result. Empty input → default garden. */
export async function resolveGarden(raw: string): Promise<GardenResult> {
  const username = normalizeUsername(raw) || siteConfig.defaultUsername;
  if (!isValidUsername(username)) return { status: "invalid", username };

  try {
    const calendar = await getContributionCalendar(username);
    return calendar ? { status: "ok", username, calendar } : { status: "not-found", username };
  } catch {
    return { status: "error", username };
  }
}
