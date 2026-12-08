"use server";

import { resolveGarden } from "@/lib/garden/resolve-garden";

/** Loads a garden without a page navigation, so the current one can animate out. */
export async function loadGarden(username: string) {
  return resolveGarden(String(username).slice(0, 100));
}
