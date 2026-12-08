import { Suspense } from "react";
import { siteConfig } from "@/lib/config";
import { isValidUsername, normalizeUsername } from "@/lib/contributions";
import { GardenMessage } from "./garden-message";
import { GardenSkeleton } from "./garden-skeleton";
import { GardenView } from "./garden-view";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Resolves which garden to show from the URL. */
export async function GardenSection({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams)[siteConfig.usernameParam];
  const username = normalizeUsername(typeof raw === "string" ? raw : "") || siteConfig.defaultUsername;

  if (!isValidUsername(username)) {
    return (
      <GardenMessage title="That doesn't look like a GitHub username">
        Usernames use letters, numbers and single hyphens, up to 39 characters.
      </GardenMessage>
    );
  }

  return (
    <Suspense key={username.toLowerCase()} fallback={<GardenSkeleton />}>
      <GardenView username={username} />
    </Suspense>
  );
}
