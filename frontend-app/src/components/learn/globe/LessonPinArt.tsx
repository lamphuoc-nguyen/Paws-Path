/**
 * Custom handcrafted SVG emblems & parchment specimen card artwork for LessonPinsLayer,
 * harmonizing the globe's lesson pins and popups with PlayerHud, StyleSwitcher,
 * SettingsDropdown (Airship Console), and Mai's Cultural Postcard.
 */
import { useId } from 'react';

function useSvgId(): string {
  return 'lp' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Rich module colour palette for each lesson card header banner and pin glow. */
export const MODULE_PALETTE: Record<string, { banner: string; accent: string; glow: string }> = {
  'earth-basics':    { banner: 'linear-gradient(135deg, #3b2a1e, #7c4a21 58%, #d97706)', accent: '#b45309', glow: 'rgba(217, 119, 6, 0.55)' },
  'restless-earth':  { banner: 'linear-gradient(135deg, #6b1414, #c2410c 58%, #f59e0b)', accent: '#c2410c', glow: 'rgba(234, 88, 12, 0.6)' },
  'rocks-minerals':  { banner: 'linear-gradient(135deg, #0c3b5e, #0284c7 58%, #38bdf8)', accent: '#0284c7', glow: 'rgba(56, 189, 248, 0.6)' },
  'weather-climate': { banner: 'linear-gradient(135deg, #163a5f, #0284c7 55%, #34d399)', accent: '#0369a1', glow: 'rgba(56, 189, 248, 0.55)' },
  'world-nature':    { banner: 'linear-gradient(135deg, #1e293b, #0f766e 58%, #34d399)', accent: '#0f766e', glow: 'rgba(52, 211, 153, 0.55)' },
  'vietnam-nature':  { banner: 'linear-gradient(135deg, #14532d, #16a34a 58%, #4ade80)', accent: '#15803d', glow: 'rgba(74, 222, 128, 0.58)' },
  'deltas-sea':      { banner: 'linear-gradient(135deg, #0e4a6b, #0891b2 55%, #fbbf24)', accent: '#0891b2', glow: 'rgba(34, 211, 238, 0.58)' },
  'map-earth':       { banner: 'linear-gradient(135deg, #1e3a8a, #2563eb 58%, #60a5fa)', accent: '#1d4ed8', glow: 'rgba(96, 165, 250, 0.58)' },
  'shaping-land':    { banner: 'linear-gradient(135deg, #713f12, #b45309 58%, #f59e0b)', accent: '#b45309', glow: 'rgba(245, 158, 11, 0.55)' },
  'water-life':      { banner: 'linear-gradient(135deg, #0f4c5c, #0d9488 58%, #38bdf8)', accent: '#0d9488', glow: 'rgba(45, 212, 191, 0.58)' },
};

export const DEFAULT_PALETTE = MODULE_PALETTE['earth-basics'];

/**
 * Handcrafted multi-tone vector emblem per geography module (replaces the generic blue book).
 * Crisp at both 20px (inside globe pins) and 28px (inside the Field Specimen Card).
 */
export function ModuleEmblem({ module, size = 20 }: { module: string; size?: number }) {
  switch (module) {
    case 'rocks-minerals':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <polygon points="8,5 20,5 25,11 14,24 3,11" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="8,5 14,11 3,11" fill="#bae6fd" />
          <polygon points="20,5 25,11 14,11" fill="#7dd3fc" />
          <polygon points="8,5 20,5 14,11" fill="#e0f2fe" />
          <polygon points="14,11 25,11 14,24" fill="#0284c7" opacity=".75" />
        </svg>
      );
    case 'restless-earth':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <path d="M4 23 L10.5 10 H17.5 L24 23 Z" fill="#573222" stroke="#2c140a" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10.5 10 Q14 14 17.5 10 L19.5 15 Q16 14 14 18 Q12 14 9 15 Z" fill="#f97316" />
          <path d="M12 10 L14 15 L16 10 Z" fill="#fde047" />
          <circle cx="14" cy="5.5" r="2.2" fill="#fef08a" />
          <circle cx="9.5" cy="7" r="1.4" fill="#fb923c" />
          <circle cx="18.5" cy="6.8" r="1.5" fill="#fb923c" />
        </svg>
      );
    case 'weather-climate':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="18.5" cy="10" r="5" fill="#fde047" stroke="#b45309" strokeWidth="1.2" />
          <path d="M7.5 19.5 C4.8 19.5 3.5 17 4.8 14.8 C5.5 13.5 6.8 13 8 13.2 C8.8 10.2 13.5 9.5 15.5 12 C18.2 11.8 20.5 13.8 20 16.5 C19.6 18.4 18 19.5 16 19.5 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M10 22 L9 25 M14.5 22 L13.5 25" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'vietnam-nature':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <path d="M3 22 L10.5 9 L16 18 L19.5 12.5 L25 22 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10.5 9 L13.5 14 L10.5 12.6 L7.8 14 Z" fill="#dcfce7" />
          <path d="M4 22 H24" stroke="#86efac" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'deltas-sea':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.4" />
          <path d="M6 15 Q10 11 14 15 T22 15" fill="none" stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 19.5 Q11 16.5 15 19.5 T21 19" fill="none" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="19" cy="8.5" r="2.6" fill="#fde047" />
        </svg>
      );
    case 'map-earth':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="#1d4ed8" stroke="#fef08a" strokeWidth="1.5" />
          <polygon points="14,5 16.8,14 14,16 11.2,14" fill="#ef4444" />
          <polygon points="14,23 16.8,14 14,12 11.2,14" fill="#ffffff" />
          <circle cx="14" cy="14" r="2.2" fill="#fde047" />
        </svg>
      );
    case 'shaping-land':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <rect x="4" y="6" width="20" height="16" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
          <path d="M4 11.5 Q11 9.5 16 12 T24 11 V16.5 Q17 18.5 11 16 T4 17 Z" fill="#d97706" />
          <path d="M4 17 Q12 15 18 17.5 T24 17 V22 H4 Z" fill="#92400e" />
        </svg>
      );
    case 'water-life':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <path d="M14 4 C14 4 7 12.5 7 17 C7 21 10.1 24 14 24 C17.9 24 21 21 21 17 C21 12.5 14 4 14 4 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M11 16.5 C11 14 12.5 11.5 14 9.5" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'world-nature':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="#0f766e" stroke="#064e3b" strokeWidth="1.4" />
          <path d="M6 19 L14 8 L22 19 Z" fill="#4ade80" stroke="#064e3b" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M14 8 L17.5 13 L14 11.8 L10.5 13 Z" fill="#ffffff" />
        </svg>
      );
    default: // earth-basics
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.4" />
          <path d="M7.5 11 C10 8.5 13.5 9.5 14.5 12 C15.5 14.5 12.5 16.5 13.5 19 C11 20 8 18 7.5 11 Z" fill="#4ade80" />
          <path d="M16.5 8.5 C19.5 9.5 21.5 12 21 15.5 C19 15 17.5 13.5 16.5 14 C16 12 15.5 10 16.5 8.5 Z" fill="#4ade80" />
        </svg>
      );
  }
}

/** Miniature antique brass compass rose shown inside stacked cluster pins. */
export function ClusterCompassIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#132145" stroke="#fde08d" strokeWidth="1.3" />
      <polygon points="12,3.5 14.4,12 12,13.6 9.6,12" fill="#f87166" />
      <polygon points="12,20.5 14.4,12 12,10.4 9.6,12" fill="#fffbeb" />
      <polygon points="3.5,12 12,9.8 13.5,12 12,14.2" fill="#fde08d" opacity=".75" />
      <polygon points="20.5,12 12,9.8 10.5,12 12,14.2" fill="#fde08d" opacity=".75" />
      <circle cx="12" cy="12" r="2.2" fill="#fde047" stroke="#5c3606" strokeWidth=".9" />
    </svg>
  );
}

/** Aged parchment SVG paper texture for the Lesson Stop Field Card & Cluster List Card. */
export function FieldCardPaper() {
  const id = useSvgId();
  return (
    <svg className="lp-paper-bg" viewBox="0 0 320 220" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={`${id}g`}>
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 .18 0" />
        </filter>
        <radialGradient id={`${id}a`} cx=".5" cy=".5" r=".75">
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#6b380b" stopOpacity=".24" />
        </radialGradient>
      </defs>
      <rect width="320" height="220" fill="#fcf3dc" />
      <g stroke="#b88a4a" strokeWidth=".8" fill="none" opacity=".24">
        <ellipse cx="265" cy="205" rx="90" ry="52" />
        <ellipse cx="265" cy="205" rx="58" ry="34" strokeDasharray="3 4" />
      </g>
      <rect width="320" height="220" filter={`url(#${id}g)`} />
      <rect width="320" height="220" fill={`url(#${id}a)`} />
    </svg>
  );
}
