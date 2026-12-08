import { Suspense } from "react";
import { GardenSection } from "@/components/garden/garden-section";
import { GardenSkeleton } from "@/components/garden/garden-skeleton";
import { UsernameForm } from "@/components/username-form";
import { siteConfig } from "@/lib/config";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-10 py-8">
      <header className="flex w-full flex-col items-center gap-5 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-stone-50">{siteConfig.name}</h1>
          <p className="mt-1 text-sm text-stone-400">{siteConfig.description}</p>
        </div>
        <UsernameForm />
      </header>

      <div className="flex w-full flex-1 items-center">
        <Suspense fallback={<GardenSkeleton />}>
          <GardenSection searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
