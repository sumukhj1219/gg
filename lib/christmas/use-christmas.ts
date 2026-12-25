"use client";

import { useSyncExternalStore } from "react";
import { isChristmasSeason } from "./season";

const subscribe = () => () => {};

/**
 * Whether to decorate. Always false on the server, so the prerendered page
 * never depends on the date; the browser decorates right after hydration.
 */
export function useChristmas(): boolean {
  return useSyncExternalStore(subscribe, () => isChristmasSeason(), () => false);
}
