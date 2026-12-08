import { Suspense, type CSSProperties } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { EdgeMeadows } from "@/components/edge-meadows";
import { GardenSection } from "@/components/garden/garden-section";
import { GardenSkeleton } from "@/components/garden/garden-skeleton";
import { GardenTransitionProvider } from "@/components/garden/garden-transition";
import { HomeLink } from "@/components/home-link";
import { UsernameForm } from "@/components/username-form";

const introDelay = (delay: string) => ({ "--intro-delay": delay }) as CSSProperties;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <GardenTransitionProvider>
      <EdgeMeadows />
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
