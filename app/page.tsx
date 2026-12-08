import { Suspense, type CSSProperties } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { GardenSection } from "@/components/garden/garden-section";
import { GardenSkeleton } from "@/components/garden/garden-skeleton";
import { GardenTransitionProvider } from "@/components/garden/garden-transition";
import { HomeLink } from "@/components/home-link";
import { UsernameForm } from "@/components/username-form";

const introDelay = (delay: string) => ({ "--intro-delay": delay }) as CSSProperties;

/**
 * One centered column: title → input → garden → username.
 * First load plays an intro: title, then the leaf lands, then the rest rises.
 * The garden canvas carries its own transparent margin for the feathered
 * edge, so the gap above it is kept small to read as even spacing.
 */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <GardenTransitionProvider>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 py-12">
        <header className="flex w-full flex-col items-center gap-5 px-4">
          <h1 className="text-3xl">
            <HomeLink>
              <Wordmark />
            </HomeLink>
          </h1>
          <div className="intro-rise flex w-full justify-center" style={introDelay("var(--intro-rest)")}>
            <UsernameForm />
          </div>
        </header>

        <div className="intro-lift w-full" style={introDelay("calc(var(--intro-rest) + 140ms)")}>
          <Suspense fallback={<GardenSkeleton />}>
            <GardenSection searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </GardenTransitionProvider>
  );
}
