import type { ReactNode } from "react";
import { siteConfig } from "@/lib/config";

const numberFormat = new Intl.NumberFormat("en-US");

function gardenUrl(username: string) {
  return `${siteConfig.url}/?${siteConfig.usernameParam}=${encodeURIComponent(username)}`;
}

function shareTargets(username: string, total: number) {
  const url = gardenUrl(username);
  const text = `${username}'s GitHub year, grown into a garden 🌱\n${numberFormat.format(total)} contributions`;
  return {
    x: `https://x.com/intent/post?${new URLSearchParams({ text, url })}`,
    // LinkedIn only accepts a URL; the card comes from the page's Open Graph tags.
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url })}`,
  };
}

function ShareLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="inline-flex size-8 items-center justify-center rounded-full text-secondary-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {children}
    </a>
  );
}

export function ShareLinks({ username, total }: { username: string; total: number }) {
  const targets = shareTargets(username, total);
  return (
    <div className="mt-2 flex items-center justify-center gap-1">
      <ShareLink href={targets.x} label="Share on X">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </ShareLink>
      <ShareLink href={targets.linkedin} label="Share on LinkedIn">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0" />
        </svg>
      </ShareLink>
    </div>
  );
}
