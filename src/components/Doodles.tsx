"use client";

/** Notion-ish hand-drawn SVGs — soft fills + imperfect outlines */

export function WelcomeDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className={className}
      aria-hidden
      fill="none"
    >
      <ellipse cx="142" cy="158" rx="78" ry="10" fill="#eceae4" />
      <path d="M48 118c2 22 18 34 36 34s34-12 36-34" fill="#f9e4d5" />
      <path
        d="M48 118c2 22 18 34 36 34s34-12 36-34"
        className="notion-stroke"
      />
      <path d="M44 116h80" className="notion-stroke" />
      <path d="M72 116c-2-28 8-48 20-58" className="notion-stroke" />
      <path d="M84 116c4-34-6-52-18-62" className="notion-stroke" />
      <path d="M92 116c10-24 28-36 40-38" className="notion-stroke" />
      <circle cx="58" cy="62" r="10" fill="#dbeddb" />
      <circle cx="58" cy="62" r="10" className="notion-stroke" />
      <circle cx="108" cy="74" r="12" fill="#dbeddb" />
      <circle cx="108" cy="74" r="12" className="notion-stroke" />

      <circle cx="168" cy="58" r="16" fill="#d3e5ef" />
      <circle cx="168" cy="58" r="16" className="notion-stroke" />
      <path d="M162 54h4M170 54h4" className="notion-stroke" strokeWidth="2" />
      <path d="M164 66c3 3 7 3 10 0" className="notion-stroke" />
      <path d="M168 74v36" className="notion-stroke" />
      <path d="M168 88c-22-12-34-6-42 4" className="notion-stroke" />
      <path d="M168 92c18-2 34 8 42 22" className="notion-stroke" />
      <path d="M168 110c-10 18-8 28-4 36" className="notion-stroke" />
      <path d="M168 110c12 16 18 26 28 32" className="notion-stroke" />

      <rect x="196" y="28" width="58" height="48" rx="10" fill="#fdecc8" />
      <rect
        x="196"
        y="28"
        width="58"
        height="48"
        rx="10"
        className="notion-stroke"
      />
      <path d="M208 44h18M208 56h24" className="notion-stroke" />
      <circle cx="238" cy="44" r="5" fill="#dbeddb" />
      <path d="M235 44l2.2 2.2 4-4" className="notion-stroke" />

      <path d="M126 34l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#f5d0c8" />
      <path
        d="M214 92l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"
        fill="#e8deee"
      />
    </svg>
  );
}


export function ResultDoodle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden fill="none">
      <rect x="8" y="12" width="48" height="48" rx="12" fill="#dbeddb" />
      <rect x="8" y="12" width="48" height="48" rx="12" className="notion-stroke" />
      <path d="M22 36l8 8 16-18" className="notion-stroke" />
      <rect x="64" y="8" width="48" height="56" rx="12" fill="#d3e5ef" />
      <rect x="64" y="8" width="48" height="56" rx="12" className="notion-stroke" />
      <path d="M76 24h24M76 36h18M76 48h22" className="notion-stroke" />
    </svg>
  );
}

export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 16" className={className} aria-hidden fill="none">
      <path
        d="M2 10c8-10 14 8 22-2s12 12 22-2 10 8 16 0"
        className="notion-stroke"
        strokeWidth="2"
      />
    </svg>
  );
}
