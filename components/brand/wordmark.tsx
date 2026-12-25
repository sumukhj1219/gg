import { WordmarkOrnament } from "./wordmark-ornament";

export function Wordmark() {
  return (
    <span className="wordmark intro-title inline-block">
      <span className="sr-only">Git Garden</span>
      <span aria-hidden>
        G
        <span className="relative inline-block">
          ı
          <WordmarkOrnament />
        </span>
        t Garden
      </span>
    </span>
  );
}
