/**
 * Handcrafted SVG art & instruments for the Spinning Earth-Core & Expedition Trail Earth Lab
 * (`LearnPanel.tsx`):
 *   - Mahogany & riveted brass observatory cabinet backdrop
 *   - Interactive Spinning Earth-Core cutaway hero with orbiting brass astrolabe rings
 *   - Bubbling brass progress tube
 *   - 10 bespoke brass-and-enamel module crests + custom SVG lesson milestone emblems
 *   - Cartographer's etched trail scenery, wax check seals, and mechanical close/back studs
 */
import { useId } from 'react';
import type { LessonModule } from '../../../config/lessons';

function useSvgId(): string {
  return 'el' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

export const MODULE_ACCENT: Record<LessonModule, string> = {
  'earth-basics': '#059669',
  'map-earth': '#0284c7',
  'restless-earth': '#dc2626',
  'shaping-land': '#d97706',
  'rocks-minerals': '#7c3aed',
  'weather-climate': '#0891b2',
  'water-life': '#16a34a',
  'world-nature': '#0d9488',
  'vietnam-nature': '#b91c1c',
  'deltas-sea': '#0369a1',
};

/** Bevelled mahogany & riveted brass Earth Lab cabinet backdrop. */
export function LabCabinetFrame() {
  const id = useSvgId();
  return (
    <svg
      className="el-frame-bg"
      viewBox="0 0 720 640"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="9" y="9" width="702" height="622" rx="14" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .28" numOctaves="3" seed="53" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.25 -.36" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--el-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--el-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--el-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="48%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#855110" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".74">
          <stop offset=".52" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity=".28" />
        </radialGradient>
      </defs>

      <rect x="1.5" y="1.5" width="717" height="637" rx="21" fill={`url(#${id}woodGrad)`} stroke="#331404" strokeWidth="2.6" />
      <rect x="2" y="2" width="716" height="636" rx="20" filter={`url(#${id}wood)`} opacity=".56" />

      <g clipPath={`url(#${id}inner)`}>
        <rect x="9" y="9" width="702" height="622" style={{ fill: 'var(--el-mat)' }} />
        <g style={{ stroke: 'var(--el-rule)' }} strokeWidth=".85" fill="none" opacity=".28">
          <circle cx="640" cy="570" r="120" strokeDasharray="3 4" />
          <circle cx="640" cy="570" r="76" />
          <ellipse cx="140" cy="110" rx="170" ry="84" />
        </g>
        <rect x="9" y="9" width="702" height="622" filter={`url(#${id}grain)`} opacity=".18" />
        <rect x="9" y="9" width="702" height="622" fill={`url(#${id}vig)`} />
        <rect className="el-mat-shine" x="-120" y="0" width="54" height="660" fill="#fff7d6" opacity=".12" />
      </g>

      <rect x="9" y="9" width="702" height="622" rx="14" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".78" />
      <rect x="11" y="11" width="698" height="618" rx="13" fill="none" style={{ stroke: 'var(--el-mat-trim)' }} strokeWidth="1" opacity=".6" />

      {/* 4 Ornate Bolted Brass Corner Plates */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.2">
        <path d="M4 28 Q4 4 28 4 L48 4 L48 12 L28 12 Q12 12 12 28 L12 48 L4 48 Z" />
        <path d="M716 28 Q716 4 692 4 L672 4 L672 12 L692 12 Q708 12 708 28 L708 48 L716 48 Z" />
        <path d="M4 612 Q4 636 28 636 L48 636 L48 628 L28 628 Q12 628 12 612 L12 592 L4 592 Z" />
        <path d="M716 612 Q716 636 692 636 L672 636 L672 628 L692 628 Q708 628 708 612 L708 592 L716 592 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth="1">
        <circle cx="14" cy="14" r="3.2" />
        <circle cx="706" cy="14" r="3.2" />
        <circle cx="14" cy="626" r="3.2" />
        <circle cx="706" cy="626" r="3.2" />
      </g>
    </svg>
  );
}

/**
 * Interactive Spinning Earth-Core Cutaway centerpiece!
 * Outer brass astrolabe rings orbit continuously while the glowing magma inner core pulses.
 */
export function SpinningEarthCore({ burstKey = 0 }: { burstKey?: number }) {
  const id = useSvgId();
  return (
    <svg
      key={burstKey}
      width="84"
      height="84"
      viewBox="0 0 92 92"
      className={`block shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${burstKey > 0 ? 'el-core-burst' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}ocean`} cx=".35" cy=".35" r=".7">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="65%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </radialGradient>
        <radialGradient id={`${id}core`} cx=".5" cy=".5" r=".55">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f97316" />
        </radialGradient>
      </defs>

      {/* Orbiting Brass Astrolabe Degree Rings */}
      <g className="el-orbit-cw">
        <circle cx="46" cy="46" r="42" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="5 5" opacity=".75" />
        <circle cx="88" cy="46" r="3" fill="#fef08a" stroke="#78350f" strokeWidth="1" />
      </g>
      <g className="el-orbit-ccw">
        <circle cx="46" cy="46" r="36.5" fill="none" stroke="#67e8f9" strokeWidth="1" strokeDasharray="8 6" opacity=".55" />
      </g>

      {/* Planet Ocean & Continents */}
      <circle cx="46" cy="46" r="31" fill={`url(#${id}ocean)`} stroke="#082f49" strokeWidth="2" />
      <path d="M21 38 Q29 24 41 28 Q36 44 24 51 Z" fill="#22c55e" stroke="#14532d" strokeWidth=".9" />
      <path d="M25 58 Q34 53 43 65 Q36 74 26 67 Z" fill="#16a34a" stroke="#14532d" strokeWidth=".9" />
      <path d="M48 64 Q58 58 67 62 Q61 73 50 72 Z" fill="#4ade80" opacity=".88" />

      {/* Geological Cutaway Quarter (Crust → Mantle → Outer Core → Pulsing Inner Core) */}
      <path d="M46 46 L46 15 A31 31 0 0 1 77 46 Z" fill="#7c2d12" stroke="#431407" strokeWidth="1.4" />
      <path d="M46 46 L46 19.5 A26.5 26.5 0 0 1 72.5 46 Z" fill="#ea580c" />
      <path d="M46 46 L46 27 A19 19 0 0 1 65 46 Z" fill="#facc15" />
      <g className="el-core-pulse">
        <circle cx="46" cy="46" r="10.5" fill={`url(#${id}core)`} stroke="#ea580c" strokeWidth="1.8" />
      </g>
      {/* Subtle glass specular arc */}
      <path d="M24 30 A26 26 0 0 1 42 20" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity=".32" />
    </svg>
  );
}

/** Horizontal brass & glass bubbling progress tube showing mastery across all 32 lessons. */
export function BrassProgressTube({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="relative h-4 w-full overflow-hidden rounded-full border-2 border-[#e2a838] bg-[#091424] shadow-inner">
      <div
        className="relative h-full rounded-full transition-all duration-500"
        style={{
          width: `${Math.max(pct, value > 0 ? 6 : 0)}%`,
          background: 'linear-gradient(90deg, #10b981 0%, #4ade80 55%, #fde047 100%)',
        }}
      >
        {pct > 8 && (
          <>
            <span className="el-bubble absolute bottom-0 left-[25%] h-1.5 w-1.5 rounded-full bg-white/85" />
            <span
              className="el-bubble absolute bottom-0 left-[62%] h-1.5 w-1.5 rounded-full bg-emerald-100/90"
              style={{ animationDelay: '0.9s' }}
            />
          </>
        )}
      </div>
      {/* Specular glass reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-0.5 h-1 rounded-full bg-white/25"
      />
    </div>
  );
}

/** Bespoke custom SVG crest for each of the 10 Earth-Lab modules. */
export function ModuleCrestSvg({ module, size = 28 }: { module: LessonModule; size?: number }) {
  const color = MODULE_ACCENT[module];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill="#fffdf5" stroke={color} strokeWidth="2.2" />
      {module === 'earth-basics' && (
        <g>
          <circle cx="16" cy="16" r="9.5" fill="#0284c7" />
          <path d="M16 16 L16 6.5 A9.5 9.5 0 0 1 25.5 16 Z" fill="#ea580c" />
          <circle cx="16" cy="16" r="3.5" fill="#fde047" />
        </g>
      )}
      {module === 'map-earth' && (
        <g>
          <path d="M7 9 L13 7 L19 9 L25 7 V23 L19 25 L13 23 L7 25 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.4" />
          <path d="M13 7 V23 M19 9 V25" stroke="#b45309" strokeWidth="1" />
          <path d="M9.5 16 Q16 12 22.5 18" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="2 2" />
        </g>
      )}
      {module === 'restless-earth' && (
        <g>
          <polygon points="7,24 13,12 19,12 25,24" fill="#57534e" stroke="#292524" strokeWidth="1.3" />
          <path d="M13 12 Q16 15 19 12 L17.5 18 L16 14.5 L14.5 18.5 Z" fill="#ef4444" />
          <circle cx="16" cy="8.5" r="2.6" fill="#f97316" />
        </g>
      )}
      {module === 'shaping-land' && (
        <g>
          <path d="M6 12 H20 C23 12 23 8 19.5 8 M6 16.5 H24 C26.5 16.5 26.5 20.5 23 20.5 M8 21 H17" fill="none" stroke="#d97706" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      )}
      {module === 'rocks-minerals' && (
        <g>
          <polygon points="16,6 21,14 19,24 13,24 11,14" fill="#a78bfa" stroke="#4c1d95" strokeWidth="1.3" />
          <polygon points="9,13 12,18 11,24 8,22.5 7,17" fill="#67e8f9" stroke="#0e7490" strokeWidth="1" />
          <polygon points="23,13 25,17 24,22.5 21,24 20,18" fill="#c4b5fd" stroke="#4c1d95" strokeWidth="1" />
        </g>
      )}
      {module === 'weather-climate' && (
        <g>
          <circle cx="12.5" cy="12" r="4.5" fill="#facc15" />
          <path d="M11 20 C11 16.5 14.5 15 16.5 16.8 C18 14 23 14.5 23.5 18 C25.5 18.5 25.5 22 23 22 H12.5 C10.5 22 10.5 20.5 11 20 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.1" />
        </g>
      )}
      {module === 'water-life' && (
        <g>
          <path d="M16 7 C16 7 23 14.5 23 19 A7 7 0 0 1 9 19 C9 14.5 16 7 16 7 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.2" />
          <path d="M14 21 C14 17 17 15 20 15 C20 18.5 17.5 21 14 21 Z" fill="#4ade80" />
        </g>
      )}
      {module === 'world-nature' && (
        <g>
          <circle cx="16" cy="16" r="9.5" fill="#0d9488" />
          <path d="M9 14 Q14 10 18 13 Q15 19 10 19 Z" fill="#4ade80" />
          <path d="M17 18 Q21 16 24 20 Q20 24 16 22 Z" fill="#86efac" />
        </g>
      )}
      {module === 'vietnam-nature' && (
        <g>
          <polygon points="6,23 13,10 20,23" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
          <polygon points="14,23 20.5,13 26,23" fill="#15803d" stroke="#14532d" strokeWidth="1.2" />
          <polygon points="16,5.5 17.2,8.5 20.4,8.5 17.8,10.3 18.8,13.2 16,11.4 13.2,13.2 14.2,10.3 11.6,8.5 14.8,8.5" fill="#facc15" stroke="#991b1b" strokeWidth=".7" />
        </g>
      )}
      {module === 'deltas-sea' && (
        <g>
          <path d="M6 19 Q11 16 16 19 T26 19 V24 H6 Z" fill="#0284c7" />
          <path d="M16 9 C18 12.5 18 15.5 16 18 C14 15.5 14 12.5 16 9 Z" fill="#f472b6" />
          <path d="M16 18 C12.5 17.5 10.5 15 10.5 12.5 C13.5 13 15 15 16 18 Z" fill="#fbcfe8" />
          <path d="M16 18 C19.5 17.5 21.5 15 21.5 12.5 C18.5 13 17 15 16 18 Z" fill="#fbcfe8" />
        </g>
      )}
    </svg>
  );
}

/** Bespoke SVG lesson emblem for each milestone node on the Expedition Trail. */
export function LessonNodeSvg({ lessonId, module }: { lessonId: string; module: LessonModule }) {
  const key = lessonId.toLowerCase();
  if (key.includes('geology')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="14" cy="14" r="8" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2" />
        <path d="M20 20 L27 27" stroke="#78350f" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.2" fill="#fff" opacity=".78" />
      </svg>
    );
  }
  if (key.includes('earth-layers')) {
    return <ModuleCrestSvg module="earth-basics" size={36} />;
  }
  if (key.includes('volcan')) {
    return <ModuleCrestSvg module="restless-earth" size={36} />;
  }
  if (key.includes('quake')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
        <path d="M5 17 H10 L13 8 L16.5 24 L20 12 L22.5 17 H27" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key.includes('plate')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="10" width="11" height="12" rx="2" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
        <rect x="17" y="9" width="11" height="12" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
        <path d="M13 16 H19" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('season')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 25 C7 13 14 6 25 6 C25 18 18 25 7 25 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.6" />
        <path d="M8 24 L21 11" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('motion')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="8" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.5" />
        <path d="M16 8 A8 8 0 0 0 16 24 Z" fill="#1e293b" opacity=".55" />
        <ellipse cx="16" cy="16" rx="13.5" ry="5" fill="none" stroke="#f59e0b" strokeWidth="1.6" transform="rotate(-22 16 16)" />
      </svg>
    );
  }
  if (key.includes('fossil')) {
    return (
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="12" fill="#fef3c7" stroke="#92400e" strokeWidth="1.8" />
        <path d="M16 16 C18 14 21 15 21 18 C21 22 16 24 12 22 C8 19 8 13 12 10 C17 7 24 9 25 15" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return <ModuleCrestSvg module={module} size={36} />;
}

/** Emerald hand-stamped wax seal for completed lessons & mastered chapters. */
export function WaxDoneSeal({ size = 24 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="el-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx=".35" cy=".3" r=".75">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064e3b" />
        </radialGradient>
      </defs>
      <path
        d="M16 2 C21 1 24 4 27 6 C31 9 31 14 29 18 C31 23 27 28 22 29 C17 31 11 30 7 27 C3 24 1 19 3 14 C2 9 6 4 11 3 Z"
        fill={`url(#${id}w)`}
        stroke="#022c22"
        strokeWidth="1.2"
      />
      <circle cx="16" cy="16" r="10" fill="none" stroke="#d1fae5" strokeWidth="1" opacity=".68" />
      <path d="M10.5 16.5 L14.5 20.5 L21.5 12" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Riveted ruby-enamel & brass close stud. */
export function LabCloseStud() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 40 40" className="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5bd" />
          <stop offset="50%" stopColor="#df9f2e" />
          <stop offset="100%" stopColor="#7a4a0b" />
        </linearGradient>
        <radialGradient id={`${id}ruby`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill={`url(#${id}rim)`} stroke="#472306" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="13.5" fill={`url(#${id}ruby)`} stroke="#5c0d14" strokeWidth="1.2" />
      <path d="M15 15 L25 25 M25 15 L15 25" stroke="#fff5f5" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="16" cy="13" rx="5" ry="2.2" fill="#ffffff" opacity=".32" transform="rotate(-22 16 13)" />
    </svg>
  );
}

/** Brass back-arrow stud used when returning from an open lesson to the Earth Lab. */
export function LabBackStud() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 40 40" className="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5bd" />
          <stop offset="50%" stopColor="#df9f2e" />
          <stop offset="100%" stopColor="#7a4a0b" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill={`url(#${id}rim)`} stroke="#472306" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="13.5" fill="#17254a" stroke="#855110" strokeWidth="1.2" />
      <path d="M23 13 L15 20 L23 27" fill="none" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
