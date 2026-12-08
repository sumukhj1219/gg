"use client";

import { useRef, useState, type InputHTMLAttributes } from "react";
import { diffGlyphs, type Glyph } from "./glyph-diff";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "defaultValue"> & {
  value: string;
  onValueChange: (value: string) => void;
  /** Static text shown before the value, e.g. "@". */
  prefix?: string;
};

/**
 * A native input whose text is drawn by an overlay, so every character can
 * blur in as it's typed and blur out as it's erased. The real input stays
 * underneath (transparent text, visible caret) for focus, selection,
 * autofill and accessibility.
 */
export function AnimatedInput({ value, onValueChange, prefix, className = "", ...props }: Props) {
  const [glyphs, setGlyphs] = useState<Glyph[]>([]);
  const [scroll, setScroll] = useState(0);
  const ids = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  function update(next: string) {
    setGlyphs((current) => diffGlyphs(current, next, () => ++ids.current));
    onValueChange(next);
  }

  function dropGlyph(id: number) {
    setGlyphs((current) => current.filter((g) => g.id !== id));
  }

  return (
    <div className={`group relative flex items-center ${className}`}>
      {prefix && <span aria-hidden className="pl-3.5 text-secondary-foreground">{prefix}</span>}
      <div className="relative min-w-0 flex-1 self-stretch">
        <input
          {...props}
          ref={inputRef}
          value={value}
          onChange={(e) => update(e.target.value)}
          onScroll={(e) => setScroll(e.currentTarget.scrollLeft)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) update("");
            props.onKeyDown?.(e);
          }}
          className="peer h-full w-full bg-transparent pr-8 pl-1 text-transparent caret-foreground outline-none selection:bg-primary/15 placeholder:text-secondary-foreground/60"
        />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1 right-8 flex items-center overflow-hidden">
          <span className="whitespace-pre text-foreground" style={{ transform: `translateX(${-scroll}px)` }}>
            {glyphs.map((g) => (
              <span
                key={g.id}
                className="glyph"
                data-exiting={g.exiting || undefined}
                onAnimationEnd={g.exiting ? () => dropGlyph(g.id) : undefined}
              >
                {g.char === " " ? " " : g.char}
              </span>
            ))}
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-label="Clear"
        tabIndex={-1}
        onClick={() => {
          update("");
          inputRef.current?.focus();
        }}
        className="absolute right-2 grid size-6 place-items-center rounded-full text-secondary-foreground transition-[opacity,filter] duration-300 hover:text-foreground data-[hidden]:pointer-events-none data-[hidden]:opacity-0 data-[hidden]:blur-sm"
        data-hidden={value ? undefined : ""}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}
