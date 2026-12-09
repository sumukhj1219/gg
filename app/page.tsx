import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { SourceLink } from "@/components/source-link";
import { EdgeMeadows } from "@/components/edge-meadows";
import { GardenSection } from "@/components/garden/garden-section";
import { GardenSkeleton } from "@/components/garden/garden-skeleton";
import { GardenTransitionProvider } from "@/components/garden/garden-transition";
import { HomeLink } from "@/components/home-link";
import { UsernameForm } from "@/components/username-form";
import { siteConfig } from "@/lib/config";
import { baseOpenGraph, baseTwitter } from "@/lib/metadata";
import { isValidUsername, normalizeUsername } from "@/lib/contributions/username";

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const raw = (await searchParams)[siteConfig.usernameParam];
  const username = typeof raw === "string" ? normalizeUsername(raw) : "";
  if (!username || !isValidUsername(username)) return {};

  // title.template doesn't apply to a page in the layout's own segment.
  const title = `@${username}'s garden · ${siteConfig.name}`;
  const description = `A year of @${username}'s GitHub contributions, grown into a miniature garden.`;
  const url = `/?${siteConfig.usernameParam}=${encodeURIComponent(username)}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { ...baseOpenGraph, title, description, url },
    twitter: { ...baseTwitter, title, description },
  };
}

const introDelay = (delay: string) => ({ "--intro-delay": delay }) as CSSProperties;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <GardenTransitionProvider>
      <EdgeMeadows />
      <main className="relative flex min-h-dvh flex-col items-center justify-center gap-4 py-12">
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
        <SourceLink />
      </main>
    </GardenTransitionProvider>
  );
}
