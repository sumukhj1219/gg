"use server";

import { resolveGarden } from "@/lib/garden/resolve-garden";

export async function loadGarden(username: string) {
  return resolveGarden(String(username).slice(0, 100));
}
