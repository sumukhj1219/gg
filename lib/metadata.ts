import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

// Next.js replaces nested metadata objects instead of merging them, so every
// route that overrides openGraph/twitter spreads these shared fields in.
export const baseOpenGraph = {
  type: "website",
  siteName: siteConfig.name,
  locale: "en_US",
} satisfies Metadata["openGraph"];

export const baseTwitter = {
  card: "summary_large_image",
} satisfies Metadata["twitter"];
