import { siteConfig } from "@/lib/config";
import { resolveGarden } from "@/lib/garden/resolve-garden";
import { GardenExplorer } from "./garden-explorer";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Server-renders the garden named in the URL; later loads happen client-side. */
export async function GardenSection({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams)[siteConfig.usernameParam];
  const result = await resolveGarden(typeof raw === "string" ? raw : "");
  return <GardenExplorer initial={result} />;
}
