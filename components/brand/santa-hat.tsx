export function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 31 25" className={className} aria-hidden>
      <defs>
        <linearGradient id="santa-hat-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ef4a3c" />
          <stop offset="1" stopColor="#a81c18" />
        </linearGradient>
      </defs>
      <path d="M4 20 C5 9 11 2 18 2 C24 2 27 7 27.5 13 C25 10 22.5 9.5 21 10 C22 13 22.5 17 22.5 20 Z" fill="url(#santa-hat-fill)" />
      <path d="M21 10 C19.5 8 17.5 7 15.5 7" stroke="#7f1512" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" fill="none" />
      <circle cx="27.5" cy="14" r="3" fill="#fff" stroke="#b9c6d4" strokeWidth="0.6" />
      <rect x="1.5" y="18" width="23" height="6" rx="3" fill="#fff" stroke="#b9c6d4" strokeWidth="0.6" />
    </svg>
  );
}
