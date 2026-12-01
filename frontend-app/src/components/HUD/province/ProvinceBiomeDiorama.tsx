import { useId, useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';

import { playSfx } from '../../../utils/uiSound';
import { BIOME_THEMES } from './provinceBiome';
import type { ProvinceBiome } from './provinceBiome';

interface SplashBurst {
  id: number;
  x: number;
  y: number;
  glyph: string;
}

/** 6 radial splash droplets matching PlayerHud & StyleSwitcher's tactile stamp bursts. */
const SPLASH_VECTORS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-30px', dy: '-22px' },
  { dx: '30px', dy: '-20px' },
  { dx: '-36px', dy: '4px' },
  { dx: '36px', dy: '6px' },
  { dx: '-20px', dy: '24px' },
  { dx: '22px', dy: '22px' },
];

interface ProvinceBiomeDioramaProps {
  biome: ProvinceBiome;
  tapHint: string;
  interactive?: boolean;
}

/**
 * Custom-drawn multi-layer SVG Living Biome Diorama housed inside the Brass Stereoscope viewport.
 * Tapping anywhere launches a 6-droplet radial splash + biome charm pop + sound effect!
 */
export default function ProvinceBiomeDiorama({
  biome,
  tapHint,
  interactive = true,
}: ProvinceBiomeDioramaProps) {
  const uid = useId().replace(/:/g, '');
  const [bursts, setBursts] = useState<SplashBurst[]>([]);
  const theme = BIOME_THEMES[biome];

  const handleTap = (e: MouseEvent<HTMLButtonElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
    const y = e.clientY ? ((e.clientY - rect.top) / rect.height) * 100 : 50;
    const id = Date.now() + Math.random();
    const glyph = theme.tapEmojis[Math.floor(Math.random() * theme.tapEmojis.length)];
    playSfx('pop', 0.35);
    setBursts((prev) => [...prev.slice(-3), { id, x, y, glyph }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 780);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={tapHint}
      title={tapHint}
      className="relative block h-full w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow-300"
    >
      {biome === 'coastal' && <CoastalScene uid={uid} />}
      {biome === 'mountain' && <MountainScene uid={uid} />}
      {biome === 'delta' && <DeltaScene uid={uid} />}
      {biome === 'heritage' && <HeritageScene uid={uid} />}

      {/* Tactile 6-droplet radial splash + floating biome charm */}
      {bursts.map((b) => (
        <span
          key={b.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          style={{ left: `${b.x}%`, top: `${b.y}%` }}
        >
          {SPLASH_VECTORS.map((v, i) => (
            <span
              key={i}
              className="pv-splash-dot"
              style={{ '--dx': v.dx, '--dy': v.dy } as CSSProperties}
            />
          ))}
          <span className="pv-burst-glyph">{b.glyph}</span>
        </span>
      ))}
    </button>
  );
}

/* ── 1. Coastal Sun & Bay (Khánh Hòa / Nha Trang / Coastal Vietnam) ────────── */
function CoastalScene({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 360 176" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="56%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id={`${uid}-sand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={`${uid}-tower`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
      </defs>

      <rect width="360" height="176" fill={`url(#${uid}-sky)`} />

      <g className="pv-sun-pulse">
        <circle cx="66" cy="40" r="28" fill="#fef08a" opacity="0.38" />
        <circle cx="66" cy="40" r="16" fill="#fde047" />
      </g>

      <g className="pv-cloud-drift" opacity="0.92">
        <path d="M 114 36 C 114 28 126 25 132 30 C 138 22 154 24 156 33 C 163 34 164 43 156 44 L 118 44 C 111 44 110 38 114 36 Z" fill="#ffffff" />
        <path d="M 244 26 C 244 20 253 17 258 22 C 264 16 276 18 278 25 C 284 26 284 33 278 34 L 248 34 C 242 34 241 29 244 26 Z" fill="#ffffff" opacity="0.86" />
      </g>

      <g className="pv-bird-soar" stroke="#0c4a6e" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M 172 48 Q 178 42 183 47 Q 188 42 194 48" />
        <path d="M 202 60 Q 206 56 210 59 Q 214 56 218 60" strokeWidth="1.6" />
      </g>

      <path d="M 0 102 Q 44 74 96 86 Q 134 95 162 104 L 0 104 Z" fill="#0369a1" opacity="0.45" />
      <path d="M 122 104 Q 168 82 212 95 Q 238 102 258 106 L 122 106 Z" fill="#0e7490" opacity="0.5" />

      <rect x="0" y="100" width="360" height="76" fill={`url(#${uid}-sea)`} />
      <g fill="#fef9c3" opacity="0.55">
        <rect x="48" y="108" width="34" height="3" rx="1.5" />
        <rect x="56" y="116" width="22" height="2.5" rx="1.25" />
        <rect x="42" y="124" width="30" height="2.5" rx="1.25" />
      </g>

      <g className="pv-wave-a" opacity="0.52">
        <path
          d="M 0 120 Q 22 114 45 120 T 90 120 T 135 120 T 180 120 T 225 120 T 270 120 T 315 120 T 360 120 T 405 120 T 450 120 T 495 120 T 540 120 T 585 120 T 630 120 T 675 120 T 720 120 L 720 142 L 0 142 Z"
          fill="#67e8f9"
        />
      </g>

      <path d="M 218 118 Q 258 76 312 72 Q 344 70 360 80 L 360 135 L 218 135 Z" fill="#15803d" />
      <path d="M 232 124 Q 274 88 324 85 Q 348 84 360 92 L 360 138 L 232 138 Z" fill="#22c55e" />
      <g transform="translate(274, 34)">
        <rect x="10" y="24" width="26" height="30" rx="2" fill={`url(#${uid}-tower)`} stroke="#7c2d12" strokeWidth="1.5" />
        <polygon points="8,26 23,12 38,26" fill="#c2410c" stroke="#7c2d12" strokeWidth="1.5" />
        <polygon points="12,15 23,3 34,15" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.5" />
        <rect x="19" y="39" width="8" height="15" rx="3" fill="#431407" />
        <rect x="40" y="34" width="16" height="20" rx="1.5" fill={`url(#${uid}-tower)`} stroke="#7c2d12" strokeWidth="1.3" />
        <polygon points="39,35 48,24 57,35" fill="#c2410c" stroke="#7c2d12" strokeWidth="1.3" />
      </g>

      <path d="M 130 176 C 165 142 225 122 360 116 L 360 176 Z" fill={`url(#${uid}-sand)`} />
      <g className="pv-wave-b" opacity="0.88">
        <path
          d="M 110 176 C 145 145 205 126 360 121 C 515 126 575 145 610 176"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="18 8"
        />
      </g>

      <g className="pv-sway" transform="translate(318, 92)">
        <path d="M 12 46 Q 4 24 14 6" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        <path d="M 14 6 Q 2 0 -4 10" fill="none" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 14 6 Q 28 -2 34 9" fill="none" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 14 6 Q 6 -6 14 -10" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        <path d="M 14 6 Q 24 12 28 22" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
      </g>

      <g className="pv-float-bob" transform="translate(104, 114)">
        <polygon points="8,0 8,16 20,16" fill="#ffffff" stroke="#0c4a6e" strokeWidth="1.2" />
        <polygon points="6,4 6,16 -2,16" fill="#fde047" stroke="#0c4a6e" strokeWidth="1.2" />
        <path d="M -5 16 L 23 16 L 19 21 L 0 21 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/* ── 2. Misty Mountain & Terraced Highlands ────────────────────────────────── */
function MountainScene({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 360 176" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id={`${uid}-peak`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>

      <rect width="360" height="176" fill={`url(#${uid}-sky)`} />
      <g className="pv-sun-pulse">
        <circle cx="282" cy="42" r="28" fill="#fef08a" opacity="0.4" />
        <circle cx="282" cy="42" r="15" fill="#fde047" />
      </g>

      <path d="M -10 130 L 62 56 L 122 104 L 194 42 L 268 106 L 332 62 L 375 130 Z" fill={`url(#${uid}-peak)`} opacity="0.72" />
      <polygon points="194,42 178,60 192,56 206,62" fill="#e0f2fe" opacity="0.75" />

      <g className="pv-cloud-drift" opacity="0.85">
        <path d="M 38 74 C 38 66 52 64 58 69 C 66 61 84 64 86 73 C 94 74 94 82 86 83 L 44 83 C 36 83 35 77 38 74 Z" fill="#ffffff" />
        <path d="M 212 88 C 212 82 223 80 228 84 C 234 78 248 80 250 87 C 256 88 256 94 250 95 L 216 95 C 210 95 209 90 212 88 Z" fill="#ffffff" opacity="0.75" />
      </g>

      <g className="pv-bird-soar" stroke="#1e293b" strokeWidth="2.1" fill="none" strokeLinecap="round">
        <path d="M 118 46 Q 126 39 133 45 Q 140 39 148 46" />
      </g>

      <path d="M 0 112 Q 95 88 185 112 Q 275 134 360 100 L 360 176 L 0 176 Z" fill="#15803d" />
      <path d="M 0 128 Q 95 106 185 128 Q 275 148 360 120 L 360 176 L 0 176 Z" fill="#22c55e" />
      <path d="M 0 146 Q 115 128 230 150 Q 305 162 360 144 L 360 176 L 0 176 Z" fill="#4ade80" />

      <path d="M 232 104 Q 238 126 232 152 L 244 152 Q 250 126 242 104 Z" fill="#7dd3fc" opacity="0.88" />
      <path d="M 236 106 Q 240 126 236 150" stroke="#ffffff" strokeWidth="2.2" strokeDasharray="5 5" opacity="0.9" />

      {[
        { x: 38, y: 112, s: 1 },
        { x: 66, y: 120, s: 0.85 },
        { x: 300, y: 110, s: 1.05 },
        { x: 330, y: 122, s: 0.88 },
      ].map((tree, idx) => (
        <g key={idx} className="pv-sway" transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}>
          <rect x="-2.5" y="16" width="5" height="12" fill="#78350f" />
          <polygon points="0,-6 -13,10 13,10" fill="#14532d" />
          <polygon points="0,3 -15,19 15,19" fill="#166534" />
        </g>
      ))}
    </svg>
  );
}

/* ── 3. Emerald River Delta & Lotus ────────────────────────────────────────── */
function DeltaScene({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 360 176" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="60%" stopColor="#fed7aa" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id={`${uid}-river`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>

      <rect width="360" height="176" fill={`url(#${uid}-sky)`} />
      <g className="pv-sun-pulse">
        <circle cx="180" cy="76" r="32" fill="#fde047" opacity="0.38" />
        <circle cx="180" cy="76" r="18" fill="#facc15" />
      </g>

      <g className="pv-cloud-drift" opacity="0.88">
        <path d="M 52 36 C 52 30 62 28 67 32 C 72 26 84 28 86 35 C 92 36 92 42 86 43 L 56 43 C 50 43 49 38 52 36 Z" fill="#fff7ed" />
      </g>

      <path d="M 0 88 Q 72 74 148 92 L 148 112 L 0 112 Z" fill="#15803d" />
      <path d="M 216 92 Q 290 74 360 88 L 360 112 L 216 112 Z" fill="#166534" />

      <rect x="0" y="96" width="360" height="80" fill={`url(#${uid}-river)`} />
      <g className="pv-wave-a" opacity="0.45">
        <path
          d="M 0 118 Q 25 113 50 118 T 100 118 T 150 118 T 200 118 T 250 118 T 300 118 T 350 118 T 400 118 T 450 118 T 500 118 T 550 118 T 600 118 T 650 118 T 720 118 L 720 132 L 0 132 Z"
          fill="#5eead4"
        />
      </g>

      <g className="pv-float-bob" transform="translate(132, 108)">
        <path d="M 0 14 Q 32 24 68 14 L 58 22 Q 32 28 10 22 Z" fill="#92400e" stroke="#451a03" strokeWidth="1.4" />
        <path d="M 20 14 Q 34 2 48 14 Z" fill="#fde68a" stroke="#92400e" strokeWidth="1.3" />
      </g>

      {[
        { x: 62, y: 138 },
        { x: 282, y: 132 },
        { x: 244, y: 148 },
      ].map((lotus, idx) => (
        <g key={idx} className="pv-float-bob" transform={`translate(${lotus.x}, ${lotus.y})`}>
          <ellipse cx="0" cy="6" rx="16" ry="5" fill="#16a34a" stroke="#14532d" strokeWidth="1" />
          <path d="M -8 4 Q -4 -6 0 4 Q 4 -6 8 4 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="1" />
          <path d="M -4 4 Q 0 -9 4 4 Z" fill="#fbcfe8" stroke="#9d174d" strokeWidth="0.9" />
        </g>
      ))}

      <circle cx="88" cy="84" r="2.6" fill="#fef08a" className="pv-firefly" />
      <circle cx="270" cy="78" r="2.4" fill="#fef08a" className="pv-firefly" />
      <circle cx="312" cy="94" r="2.2" fill="#fde047" className="pv-firefly" />
    </svg>
  );
}

/* ── 4. Heritage Capital & Blossom Skyline ─────────────────────────────────── */
function HeritageScene({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 360 176" className="block h-full w-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="52%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      <rect width="360" height="176" fill={`url(#${uid}-sky)`} />
      <g className="pv-sun-pulse">
        <circle cx="92" cy="52" r="26" fill="#fef08a" opacity="0.35" />
        <circle cx="92" cy="52" r="15" fill="#fde047" />
      </g>

      <g className="pv-cloud-drift" opacity="0.85">
        <path d="M 196 34 C 196 27 206 25 212 29 C 218 22 232 25 234 33 C 240 34 240 41 234 42 L 200 42 C 194 42 193 36 196 34 Z" fill="#fffbeb" />
      </g>

      <g fill="#4c1d95" opacity="0.55">
        <rect x="18" y="82" width="26" height="60" rx="2" />
        <rect x="50" y="64" width="24" height="78" rx="2" />
        <rect x="82" y="90" width="22" height="52" rx="2" />
        <rect x="256" y="72" width="28" height="70" rx="2" />
        <rect x="290" y="54" width="24" height="88" rx="2" />
        <rect x="320" y="86" width="26" height="56" rx="2" />
      </g>

      <rect x="0" y="128" width="360" height="48" fill="#312e81" />
      <g className="pv-wave-a" opacity="0.35">
        <path
          d="M 0 140 Q 25 136 50 140 T 100 140 T 150 140 T 200 140 T 250 140 T 300 140 T 350 140 T 400 140 T 450 140 T 500 140 T 550 140 T 600 140 T 650 140 T 720 140 L 720 150 L 0 150 Z"
          fill="#c4b5fd"
        />
      </g>

      <g transform="translate(142, 62)">
        <rect x="12" y="42" width="52" height="26" rx="2" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
        <rect x="30" y="50" width="16" height="18" rx="4" fill="#fef08a" />
        <path d="M 2 44 Q 38 24 74 44 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
        <rect x="20" y="22" width="36" height="16" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" />
        <path d="M 10 24 Q 38 6 66 24 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <circle cx="38" cy="7" r="3" fill="#fef08a" />
      </g>

      <circle cx="48" cy="36" r="2.3" fill="#fef08a" className="pv-firefly" />
      <circle cx="264" cy="40" r="2.6" fill="#fbcfe8" className="pv-firefly" />
      <circle cx="322" cy="34" r="2" fill="#fef08a" className="pv-firefly" />
      <circle cx="128" cy="42" r="2.4" fill="#f9a8d4" className="pv-firefly" />
    </svg>
  );
}
