"use client";

import { useEffect, useState } from "react";
import { useChristmas } from "@/lib/christmas/use-christmas";
import { growTotal } from "@/lib/garden/animation/timing";
import { msUntilIntroReveal } from "@/lib/intro";
import { CountUp } from "@/components/ui/count-up";
import { ShareLinks } from "./share-links";

const numberFormat = new Intl.NumberFormat("en-US");

export function GardenCaption({ username, total, pending }: { username: string; total: number; pending: boolean }) {
  const [delay, setDelay] = useState<number | null>(null);
  const christmas = useChristmas();
  useEffect(() => {
    const id = requestAnimationFrame(() => setDelay(msUntilIntroReveal()));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <footer
      className={`px-4 text-center transition-[opacity,filter] duration-300 ${pending ? "opacity-40 blur-[1.5px]" : ""}`}
    >
      <h2 className="text-base font-medium tracking-tight">
        {christmas && "Merry Christmas, "}
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-4 hover:underline"
        >
          @{username}
        </a>
      </h2>
      <p className="mt-0.5 text-sm text-secondary-foreground">
        <CountUp value={total} delay={delay} duration={growTotal} format={numberFormat.format} /> contributions this
        year
        <span aria-hidden className="ml-1.5 mr-0.5">
          ·
        </span>
        <ShareLinks username={username} total={total} christmas={christmas} />
      </p>
    </footer>
  );
}
