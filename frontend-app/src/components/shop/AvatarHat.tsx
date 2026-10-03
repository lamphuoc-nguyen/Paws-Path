import type { ReactElement } from 'react';

import type { HatCode } from '../../services/shopApi';

const OUTLINE = '#2b2f45';

/**
 * Hat drawings (viewBox 0 0 100 64, brim along the bottom). Drawn here so they stay crisp at any
 * avatar size and need no image files.
 */
const HATS: Record<HatCode, ReactElement> = {
  HAT_PARTY: (
    <>
      <path d="M30 60 L50 6 L70 60 Z" fill="#f472b6" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 38 L60 31 M34 50 L65 42 M44 22 L55 19" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="50" cy="60" rx="22" ry="3.5" fill="#c026d3" stroke={OUTLINE} strokeWidth="2" />
      <circle cx="50" cy="7" r="6" fill="#fde047" stroke={OUTLINE} strokeWidth="2" />
    </>
  ),
  HAT_EXPLORER: (
    <>
      <ellipse cx="50" cy="54" rx="46" ry="9" fill="#c9a464" stroke={OUTLINE} strokeWidth="2.5" />
      <path d="M24 52 Q24 16 50 16 Q76 16 76 52 Z" fill="#e3c88d" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M25 42 Q50 48 75 42 L76 51 Q50 57 24 51 Z" fill="#7c4a1e" />
      <path d="M36 24 Q44 19 52 20" stroke="#fff7e0" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
    </>
  ),
  HAT_NON_LA: (
    <>
      <path d="M3 56 L50 5 L97 56 Q50 64 3 56 Z" fill="#f3dfa2" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 5 L30 59 M50 5 L50 61 M50 5 L70 59 M50 5 L15 57 M50 5 L85 57" stroke="#cfae5f" strokeWidth="1.5" />
      <path d="M14 46 Q50 54 86 46" stroke="#e11d48" strokeWidth="3" fill="none" />
    </>
  ),
  HAT_FLOWER: (
    <>
      <path d="M6 52 Q50 30 94 52" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[
        [14, 46, '#f472b6'],
        [32, 38, '#fde047'],
        [50, 35, '#f87171'],
        [68, 38, '#a78bfa'],
        [86, 46, '#60a5fa'],
      ].map(([x, y, c]) => (
        <g key={`${x}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={7 * Math.cos((a * Math.PI) / 180)} cy={7 * Math.sin((a * Math.PI) / 180)} r="6" fill={c as string} stroke={OUTLINE} strokeWidth="1.5" />
          ))}
          <circle r="4.5" fill="#fff7d6" stroke={OUTLINE} strokeWidth="1.5" />
        </g>
      ))}
    </>
  ),
  HAT_GRAD: (
    <>
      <path d="M28 34 L28 52 Q50 60 72 52 L72 34 Z" fill="#1f2937" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M4 28 L50 12 L96 28 L50 44 Z" fill="#374151" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="50" cy="28" r="3" fill="#fbbf24" />
      <path d="M50 28 L82 36 L82 52" stroke="#fbbf24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="78" y="50" width="8" height="10" rx="2" fill="#fbbf24" stroke={OUTLINE} strokeWidth="1.5" />
    </>
  ),
  HAT_WIZARD: (
    <>
      <path d="M26 56 Q38 30 46 10 Q50 0 64 8 Q56 14 58 30 Q62 46 74 56 Z" fill="#4f46e5" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="50" cy="57" rx="38" ry="6" fill="#4338ca" stroke={OUTLINE} strokeWidth="2.5" />
      <path d="M44 34 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 Z" fill="#fde047" />
      <circle cx="56" cy="22" r="2.5" fill="#fde047" />
      <circle cx="38" cy="48" r="2" fill="#fde047" />
    </>
  ),
  HAT_CROWN: (
    <>
      <path d="M18 58 L14 22 L32 38 L50 10 L68 38 L86 22 L82 58 Z" fill="#fbbf24" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="18" y="50" width="64" height="8" fill="#f59e0b" stroke={OUTLINE} strokeWidth="2" />
      <circle cx="50" cy="40" r="5" fill="#ef4444" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="32" cy="46" r="3.5" fill="#3b82f6" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="68" cy="46" r="3.5" fill="#22c55e" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="14" cy="21" r="3" fill="#fde68a" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="50" cy="9" r="3" fill="#fde68a" stroke={OUTLINE} strokeWidth="1.5" />
      <circle cx="86" cy="21" r="3" fill="#fde68a" stroke={OUTLINE} strokeWidth="1.5" />
    </>
  ),
};

/** A hat drawing, `width` px wide (height follows the 100:64 shape). */
export default function AvatarHat({ hat, width, className = '' }: { hat: HatCode; width: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 64"
      width={width}
      height={width * 0.64}
      aria-hidden="true"
      className={`pointer-events-none overflow-visible drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] ${className}`}
    >
      {HATS[hat]}
    </svg>
  );
}
