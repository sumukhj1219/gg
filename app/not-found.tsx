import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { SourceLink } from "@/components/source-link";
import { EdgeMeadows } from "@/components/edge-meadows";
import { buttonClassName } from "@/components/ui/button";
import { NotFoundGarden } from "@/components/not-found/not-found-garden";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: `Page not found · ${siteConfig.name}` },
};

const introDelay = (delay: string) => ({ "--intro-delay": delay }) as CSSProperties;

export default function NotFound() {
  return (
    <>
      <EdgeMeadows />
      <main className="relative flex min-h-dvh flex-col items-center justify-center gap-4 py-12">
        <header className="flex w-full flex-col items-center px-4">
          <h1 className="text-3xl">
            <Link href="/">
              <Wordmark />
            </Link>
          </h1>
        </header>

        <div className="intro-lift w-full" style={introDelay("var(--intro-rest)")}>
          <NotFoundGarden />
        </div>

        <footer
          className="intro-rise flex flex-col items-center gap-4 px-4 text-center"
          style={introDelay("calc(var(--intro-rest) + 140ms)")}
        >
          <div>
            <h2 className="text-base font-medium tracking-tight">This path is overgrown</h2>
            <p className="mt-0.5 text-sm text-secondary-foreground">
              Nothing was planted here, so the weeds grew a 404.
            </p>
          </div>
          <Link
            href="/"
            className={buttonClassName}
          >
            Back to the garden
          </Link>
        </footer>
        <SourceLink />
      </main>
    </>
  );
}
