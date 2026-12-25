"use client";

import { useChristmas } from "@/lib/christmas/use-christmas";
import { Leaf } from "./leaf";
import { SantaHat } from "./santa-hat";

/** What sits on the wordmark's dotless "i". */
export function WordmarkOrnament() {
  if (useChristmas()) {
    return (
      <span className="santa-hat-anchor">
        <SantaHat className="intro-title block size-full overflow-visible" />
      </span>
    );
  }
  return (
    <span className="leaf-anchor">
      <Leaf className="intro-leaf leaf" />
    </span>
  );
}
