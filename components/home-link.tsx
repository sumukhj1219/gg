"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/config";
import { useGardenTransition } from "./garden/garden-transition";

/** Links home; with JS it swaps back to the default garden in place. */
export function HomeLink({ children }: { children: ReactNode }) {
  const { load } = useGardenTransition();
  return (
    <Link
      href="/"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        load(siteConfig.defaultUsername);
      }}
    >
      {children}
    </Link>
  );
}
