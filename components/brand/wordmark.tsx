import { Leaf } from "./leaf";

/**
 * "Git Garden" with a leaf in place of the dot on the i. Uses a dotless ı
 * so the leaf replaces the dot instead of covering it.
 */
export function Wordmark() {
  return (
    <span className="wordmark intro-title inline-block">
      <span className="sr-only">Git Garden</span>
      <span aria-hidden>
        G
        <span className="relative inline-block">
          ı
          <span className="leaf-anchor">
            <Leaf className="intro-leaf leaf" />
          </span>
        </span>
        t Garden
      </span>
    </span>
  );
}
