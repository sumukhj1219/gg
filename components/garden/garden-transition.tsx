"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadGarden } from "@/app/actions";
import { siteConfig } from "@/lib/config";
import { sinkTotal } from "@/lib/garden/animation/timing";
import type { GardenResult } from "@/lib/garden/garden-result";

interface GardenTransition {
  /** Latest loaded garden, or null to use the server-rendered one. */
  result: GardenResult | null;
  /** True while a new garden is loading (the current one sinks). */
  isPending: boolean;
  /** Increments per completed load, to replay entrance effects. */
  loadId: number;
  load: (username: string) => void;
}

const GardenTransitionContext = createContext<GardenTransition>({
  result: null,
  isPending: false,
  loadId: 0,
  load: () => {},
});

export const useGardenTransition = () => useContext(GardenTransitionContext);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function urlFor(username: string) {
  const name = username.trim();
  return name ? `/?${new URLSearchParams({ [siteConfig.usernameParam]: name })}` : "/";
}

/**
 * Loads gardens in place (Server Action + history), so the garden on
 * screen can animate out and the next one in, instead of a page swap.
 */
export function GardenTransitionProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<GardenResult | null>(null);
  const [isPending, setPending] = useState(false);
  const [loadId, setLoadId] = useState(0);
  const latest = useRef(0);

  const fetchGarden = useCallback(async (username: string, push: boolean) => {
    const id = ++latest.current;
    setPending(true);
    if (push) window.history.pushState(null, "", urlFor(username));

    // Let the current plants finish sinking even when the data is cached.
    const [next] = await Promise.all([
      loadGarden(username).catch((): GardenResult => ({ status: "error", username })),
      wait(sinkTotal),
    ]);
    if (id !== latest.current) return; // a newer request won

    setResult(next);
    setLoadId((n) => n + 1);
    setPending(false);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      void fetchGarden(params.get(siteConfig.usernameParam) ?? "", false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [fetchGarden]);

  const value = useMemo<GardenTransition>(
    () => ({ result, isPending, loadId, load: (username) => void fetchGarden(username, true) }),
    [result, isPending, loadId, fetchGarden],
  );

  return <GardenTransitionContext value={value}>{children}</GardenTransitionContext>;
}
