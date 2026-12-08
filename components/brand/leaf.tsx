/** Small leaf used as the dot of the "i" in the wordmark. Origin is the stem. */
export function Leaf({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 30" className={className} aria-hidden>
      <defs>
        <linearGradient id="leaf-fill" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2f5c19" />
          <stop offset="0.55" stopColor="#4f8727" />
          <stop offset="1" stopColor="#8cbd3a" />
        </linearGradient>
      </defs>
      <path d="M10 29.5 L10 26" stroke="#2f5c19" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 26.5 C2.5 21 1.5 10 10 1 C18.5 10 17.5 21 10 26.5 Z" fill="url(#leaf-fill)" />
      <path
        d="M10 25 L10 5 M10 19 L5.5 15 M10 19 L14.5 15 M10 13 L6.5 10 M10 13 L13.5 10"
        stroke="#d6ec86"
        strokeOpacity="0.55"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
