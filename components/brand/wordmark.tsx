import { Leaf } from "./leaf";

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
