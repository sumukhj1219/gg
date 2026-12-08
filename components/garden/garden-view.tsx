import { getContributionCalendar } from "@/lib/contributions";
import { siteConfig } from "@/lib/config";
import { GardenCanvas } from "./garden-canvas";
import { GardenMessage } from "./garden-message";
import { GardenStage } from "./garden-stage";

const numberFormat = new Intl.NumberFormat("en-US");

/** Fetches a user's contributions and shows their garden. */
export async function GardenView({ username }: { username: string }) {
  let calendar;
  try {
    calendar = await getContributionCalendar(username);
  } catch {
    return (
      <GardenMessage title="The garden gate is stuck">
        We couldn&apos;t reach GitHub right now. Try again in a moment.
      </GardenMessage>
    );
  }

  if (!calendar) {
    return (
      <GardenMessage title={`No garden found for @${username}`}>
        Check the spelling — it should match the GitHub profile URL.
      </GardenMessage>
    );
  }

  const isDefault = username.toLowerCase() === siteConfig.defaultUsername.toLowerCase();

  return (
    <section className="flex w-full flex-col items-center gap-4">
      <header className="px-4 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-stone-100">
          <a
            href={`https://github.com/${calendar.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            @{calendar.username}
          </a>
          &apos;s garden
        </h2>
        <p className="mt-1 text-sm text-stone-400">
          {numberFormat.format(calendar.total)} contributions in the last year
          {isDefault && " · sample garden"}
        </p>
      </header>
      <GardenStage>
        <GardenCanvas calendar={calendar} />
      </GardenStage>
      <p className="px-4 text-center text-xs text-stone-500">
        Bare soil means a quiet day. Moss, grass and flowers grow with every contribution.
      </p>
    </section>
  );
}
