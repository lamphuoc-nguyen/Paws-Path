/**
 * Handcrafted RPG Dialogue Quest & Star Treasure Chest SVG art for ALL 32 lessons
 * (`LessonView.tsx` & `QuickCheck.tsx`):
 *   - Bevelled Mahogany & Riveted Brass RPG Quest Stage Cabinet (`QuestCabinetFrame`)
 *   - Module-aware Animated Thematic RPG Cutscene Vignettes for all 10 Earth-Lab modules (`ModuleStageVignette`)
 *   - Custom Animated Star Treasure Chest (`StarTreasureChestSvg`) — closed/bouncing during QuickCheck, overflowing on Reward
 *   - Custom Brass Waypoint Emblems, Mission Star Badges, Combo Streak Flame, Wax Explorer Diploma Seal,
 *     and bespoke Brass UI icons (zero raw Unicode emojis!)
 */
import { useId } from 'react';
import type { LessonModule } from '../../../config/lessons';
import { MODULE_ACCENT } from './EarthLabArt';

function useSvgId(): string {
  return 'lq' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Rich RPG stage backdrop palettes per Earth-Lab module. */
export const MODULE_STAGE_THEME: Record<
  LessonModule,
  { skyTop: string; skyMid: string; skyBot: string; glow: string; hill: string; accent: string }
> = {
  'earth-basics': {
    skyTop: '#0d223f',
    skyMid: '#184b6e',
    skyBot: '#0f3b35',
    glow: '#fde047',
    hill: '#092425',
    accent: MODULE_ACCENT['earth-basics'],
  },
  'map-earth': {
    skyTop: '#0b1838',
    skyMid: '#173e72',
    skyBot: '#0c2c52',
    glow: '#38bdf8',
    hill: '#081b38',
    accent: MODULE_ACCENT['map-earth'],
  },
  'restless-earth': {
    skyTop: '#240b12',
    skyMid: '#5a1b18',
    skyBot: '#2f120b',
    glow: '#fb923c',
    hill: '#1c0a07',
    accent: MODULE_ACCENT['restless-earth'],
  },
  'shaping-land': {
    skyTop: '#2c1d0d',
    skyMid: '#7c4a1d',
    skyBot: '#46260d',
    glow: '#fbbf24',
    hill: '#2a1608',
    accent: MODULE_ACCENT['shaping-land'],
  },
  'rocks-minerals': {
    skyTop: '#1c1036',
    skyMid: '#442073',
    skyBot: '#21103d',
    glow: '#c084fc',
    hill: '#140a26',
    accent: MODULE_ACCENT['rocks-minerals'],
  },
  'weather-climate': {
    skyTop: '#0a2942',
    skyMid: '#0e627e',
    skyBot: '#133e54',
    glow: '#67e8f9',
    hill: '#0a2538',
    accent: MODULE_ACCENT['weather-climate'],
  },
  'water-life': {
    skyTop: '#08291d',
    skyMid: '#125c3c',
    skyBot: '#0c3b28',
    glow: '#4ade80',
    hill: '#062016',
    accent: MODULE_ACCENT['water-life'],
  },
  'world-nature': {
    skyTop: '#092c34',
    skyMid: '#0f6466',
    skyBot: '#14413e',
    glow: '#2dd4bf',
    hill: '#082324',
    accent: MODULE_ACCENT['world-nature'],
  },
  'vietnam-nature': {
    skyTop: '#2b1212',
    skyMid: '#732920',
    skyBot: '#114147',
    glow: '#fcd34d',
    hill: '#0b2b30',
    accent: MODULE_ACCENT['vietnam-nature'],
  },
  'deltas-sea': {
    skyTop: '#082440',
    skyMid: '#0c527a',
    skyBot: '#09384a',
    glow: '#38bdf8',
    hill: '#062030',
    accent: MODULE_ACCENT['deltas-sea'],
  },
};

/** Bevelled mahogany & riveted brass RPG Quest cabinet frame. */
export function QuestCabinetFrame({ accent = '#059669' }: { accent?: string }) {
  const id = useSvgId();
  return (
    <svg
      className="lq-frame-bg"
      viewBox="0 0 680 620"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="9" y="9" width="662" height="602" rx="15" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".012 .28" numOctaves="3" seed="71" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.2 -.35" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".84" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .44 0 0 0 0 .28 0 0 0 0 .09 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--lq-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--lq-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--lq-wood-lo)' }} />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="50%" stopColor="#e2a838" />
          <stop offset="100%" stopColor="#834e0f" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx=".5" cy=".5" r=".75">
          <stop offset=".54" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#4c2606" stopOpacity=".24" />
        </radialGradient>
      </defs>

      <rect x="1.5" y="1.5" width="677" height="617" rx="22" fill={`url(#${id}woodGrad)`} stroke="#331404" strokeWidth="2.6" />
      <rect x="2" y="2" width="676" height="616" rx="21" filter={`url(#${id}wood)`} opacity=".54" />

      <g clipPath={`url(#${id}inner)`}>
        <rect x="9" y="9" width="662" height="602" style={{ fill: 'var(--lq-mat)' }} />
        <g style={{ stroke: 'var(--lq-rule)' }} strokeWidth=".85" fill="none" opacity=".25">
          <circle cx="600" cy="540" r="115" strokeDasharray="3 4" />
          <circle cx="600" cy="540" r="72" />
          <circle cx="95" cy="95" r="90" strokeDasharray="4 5" />
        </g>
        <rect x="9" y="9" width="662" height="602" filter={`url(#${id}grain)`} opacity=".16" />
        <rect x="9" y="9" width="662" height="602" fill={`url(#${id}vig)`} />
        <rect className="lq-mat-shine" x="-120" y="0" width="54" height="640" fill="#fff7d6" opacity=".11" />
      </g>

      <rect x="9" y="9" width="662" height="602" rx="15" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".76" />
      <rect x="11" y="11" width="658" height="598" rx="14" fill="none" stroke={accent} strokeWidth="1.2" opacity=".32" />

      {/* 4 Bolted Brass Corner Mounts */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.2">
        <path d="M4 28 Q4 4 28 4 L48 4 L48 12 L28 12 Q12 12 12 28 L12 48 L4 48 Z" />
        <path d="M676 28 Q676 4 652 4 L632 4 L632 12 L652 12 Q668 12 668 28 L668 48 L676 48 Z" />
        <path d="M4 592 Q4 616 28 616 L48 616 L48 608 L28 608 Q12 608 12 592 L12 572 L4 572 Z" />
        <path d="M676 592 Q676 616 652 616 L632 616 L632 608 L652 608 Q668 608 668 592 L668 572 L676 572 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth="1">
        <circle cx="14" cy="14" r="3.1" />
        <circle cx="666" cy="14" r="3.1" />
        <circle cx="14" cy="606" r="3.1" />
        <circle cx="666" cy="606" r="3.1" />
      </g>
    </svg>
  );
}

/**
 * Animated Thematic RPG Cutscene Vignette!
 * Adapts its handcrafted multi-layer illustration to each of the 10 Earth-Lab modules.
 * Compact height for `explore`/`world` and full hero height for `start`.
 */
export function ModuleStageVignette({
  module,
  compact = false,
}: {
  module: LessonModule;
  compact?: boolean;
}) {
  const id = useSvgId();
  const theme = MODULE_STAGE_THEME[module];
  const h = compact ? 92 : 148;

  return (
    <svg
      viewBox={compact ? '0 0 560 92' : '0 0 560 148'}
      className="block w-full select-none"
      style={{ height: `${h}px` }}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.skyTop} />
          <stop offset="60%" stopColor={theme.skyMid} />
          <stop offset="100%" stopColor={theme.skyBot} />
        </linearGradient>
        <radialGradient id={`${id}aura`} cx=".5" cy=".46" r=".48">
          <stop offset="0%" stopColor={theme.glow} stopOpacity=".46" />
          <stop offset="65%" stopColor={theme.glow} stopOpacity=".12" />
          <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      {/* Deep Storybook Sky & Central Magical Aura */}
      <rect width="560" height={h} fill={`url(#${id}sky)`} />
      <ellipse cx="280" cy={compact ? 46 : 74} rx="220" ry={compact ? 48 : 74} fill={`url(#${id}aura)`} className="lq-aura-pulse" />

      {/* Subtle brass astrolabe rings etched behind the scene */}
      <g fill="none" stroke="#fde68a" strokeOpacity=".16" strokeWidth="1.2">
        <circle cx="280" cy={compact ? 52 : 76} r={compact ? 56 : 72} strokeDasharray="5 6" className="lq-orbit-cw" />
        <circle cx="280" cy={compact ? 52 : 76} r={compact ? 38 : 50} strokeDasharray="3 5" className="lq-orbit-ccw" />
      </g>

      {/* Twinkling fireflies / star motes */}
      <g fill="#fef9c3">
        {[
          { x: 58, y: 24, r: 2.2, d: '0s' },
          { x: 138, y: 18, r: 1.6, d: '0.7s' },
          { x: 422, y: 22, r: 2.3, d: '0.4s' },
          { x: 504, y: 30, r: 1.7, d: '1.1s' },
          { x: 205, y: 20, r: 1.5, d: '1.5s' },
          { x: 356, y: 16, r: 1.8, d: '0.9s' },
        ].map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            className="lq-twinkle"
            style={{ animationDelay: s.d }}
          />
        ))}
      </g>

      {/* Distant Layered Storybook Silhouette Hills */}
      <path
        d={
          compact
            ? 'M0 92 L0 64 Q85 44 175 62 T365 56 T560 66 L560 92 Z'
            : 'M0 148 L0 108 Q85 78 175 104 T365 94 T560 112 L560 148 Z'
        }
        fill={theme.hill}
        opacity=".68"
      />
      <path
        d={
          compact
            ? 'M0 92 L0 74 Q140 60 280 76 T560 72 L560 92 Z'
            : 'M0 148 L0 124 Q140 106 280 126 T560 118 L560 148 Z'
        }
        fill={theme.hill}
      />

      {/* Module-Specific Animated Centerpiece Story Diorama */}
      <g transform={compact ? 'translate(0, -24) scale(0.84)' : undefined} style={{ transformOrigin: '280px 76px' }}>
        {module === 'earth-basics' && (
          <g>
            {/* Left: Glowing Quartz Crystal */}
            <g className="lq-float-slow" style={{ transformOrigin: '132px 76px' }}>
              <polygon points="132,38 148,58 142,102 122,102 116,58" fill="#67e8f9" stroke="#ecfeff" strokeWidth="1.6" />
              <polygon points="132,38 148,58 132,76 116,58" fill="#e0f2fe" opacity=".75" />
              <polygon points="116,58 124,78 112,96 104,76" fill="#22d3ee" opacity=".85" />
              <path d="M162 72 Q196 58 228 72" fill="none" stroke="#fde047" strokeWidth="2.2" strokeDasharray="5 5" className="lq-flow-dash" />
            </g>
            {/* Center: Cutaway Spinning Earth Orb */}
            <g className="lq-float-mid" style={{ transformOrigin: '280px 76px' }}>
              <circle cx="280" cy="76" r="34" fill="#0284c7" stroke="#fef08a" strokeWidth="2" />
              <path d="M254 68 Q265 54 276 60 Q271 78 256 85 Z" fill="#22c55e" />
              <path d="M262 94 Q274 88 282 102 Q272 108 262 100 Z" fill="#16a34a" />
              <path d="M280 76 L280 42 A34 34 0 0 1 314 76 Z" fill="#9a3412" />
              <path d="M280 76 L280 48 A28 28 0 0 1 308 76 Z" fill="#f97316" />
              <path d="M280 76 L280 57 A19 19 0 0 1 299 76 Z" fill="#facc15" />
              <circle cx="280" cy="76" r="9.5" fill="#fffbeb" stroke="#fb923c" strokeWidth="2" className="lq-core-beat" />
            </g>
            {/* Right: Glowing Explorer Lens / Tablet */}
            <g className="lq-float-slow" style={{ transformOrigin: '428px 76px', animationDelay: '0.8s' }}>
              <path d="M332 72 Q366 58 398 72" fill="none" stroke="#fde047" strokeWidth="2.2" strokeDasharray="5 5" className="lq-flow-dash" />
              <rect x="404" y="48" width="46" height="58" rx="9" fill="#1e293b" stroke={`url(#${id}gold)`} strokeWidth="3" />
              <rect x="410" y="55" width="34" height="38" rx="4" fill="#38bdf8" opacity=".88" />
              <path d="M414 84 L424 70 L432 78 L440 65 L444 84 Z" fill="#0f766e" />
              <circle cx="427" cy="99" r="3" fill="#fde047" />
            </g>
          </g>
        )}

        {module === 'map-earth' && (
          <g>
            {/* Sun with rotating rays on the left */}
            <g transform="translate(134 74)">
              <circle cx="0" cy="0" r="24" fill="#fde047" opacity=".28" className="lq-aura-pulse" />
              <g className="lq-orbit-cw">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line key={deg} x1="0" y1="-26" x2="0" y2="-19" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${deg})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="15" fill="#facc15" stroke="#fffbeb" strokeWidth="1.5" />
            </g>
            {/* Elliptical orbit path & tilted Armillary Globe */}
            <ellipse cx="280" cy="78" rx="150" ry="30" fill="none" stroke="#93c5fd" strokeWidth="1.8" strokeDasharray="6 6" className="lq-flow-dash" />
            <g transform="translate(280 76) rotate(-18)" className="lq-float-mid">
              <circle cx="0" cy="0" r="30" fill="#0284c7" stroke="#fde68a" strokeWidth="2.2" />
              <ellipse cx="0" cy="0" rx="14" ry="30" fill="none" stroke="#bae6fd" strokeWidth="1.2" opacity=".7" />
              <line x1="-30" y1="0" x2="30" y2="0" stroke="#bae6fd" strokeWidth="1.2" opacity=".7" />
              <path d="M-16 -10 Q-4 -20 8 -8 Q2 8 -14 10 Z" fill="#4ade80" opacity=".9" />
              <line x1="0" y1="-38" x2="0" y2="38" stroke="#fde047" strokeWidth="2.2" />
            </g>
            {/* Brass Compass Rose on the right */}
            <g transform="translate(432 76)" className="lq-float-slow">
              <circle cx="0" cy="0" r="22" fill="#1e293b" stroke={`url(#${id}gold)`} strokeWidth="2.6" />
              <polygon points="0,-16 4,0 0,16 -4,0" fill="#ef4444" />
              <polygon points="-14,0 0,-4 14,0 0,4" fill="#fef08a" />
              <circle cx="0" cy="0" r="3.5" fill="#fffbeb" />
            </g>
          </g>
        )}

        {module === 'restless-earth' && (
          <g>
            {/* Erupting Stylized Storybook Volcano & Glowing Magma Cracks */}
            <g className="lq-float-slow" style={{ transformOrigin: '280px 36px' }}>
              <circle cx="262" cy="34" r="14" fill="#94a3b8" opacity=".45" />
              <circle cx="280" cy="24" r="18" fill="#cbd5e1" opacity=".52" />
              <circle cx="298" cy="34" r="13" fill="#94a3b8" opacity=".42" />
            </g>
            <polygon points="184,126 254,50 306,50 376,126" fill="#451a03" stroke="#9a3412" strokeWidth="2" />
            <polygon points="254,50 280,58 306,50 296,76 280,68 264,76" fill="#f97316" className="lq-aura-pulse" />
            {/* Magma Sparks */}
            <circle cx="268" cy="40" r="3" fill="#fef08a" className="lq-spark-rise" />
            <circle cx="284" cy="34" r="3.4" fill="#fb923c" className="lq-spark-rise" style={{ animationDelay: '0.45s' }} />
            <circle cx="296" cy="42" r="2.6" fill="#fde047" className="lq-spark-rise" style={{ animationDelay: '0.9s' }} />
            {/* Tectonic Plate Arrows */}
            <path d="M126 98 L174 98" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" className="lq-nudge-right" />
            <polygon points="178,98 168,92 168,104" fill="#fde047" className="lq-nudge-right" />
            <path d="M434 98 L386 98" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" className="lq-nudge-left" />
            <polygon points="382,98 392,92 392,104" fill="#fde047" className="lq-nudge-left" />
          </g>
        )}

        {module === 'shaping-land' && (
          <g>
            {/* Terraced Canyon & Sparkling River Carving Through */}
            <path d="M88 122 L152 62 L210 62 L244 122 Z" fill="#b45309" stroke="#fde68a" strokeWidth="1.4" />
            <path d="M316 122 L352 56 L418 56 L472 122 Z" fill="#9a3412" stroke="#fde68a" strokeWidth="1.4" />
            <path d="M210 124 Q260 98 280 86 T340 124 Z" fill="#0ea5e9" />
            <path d="M250 116 Q280 100 310 114" fill="none" stroke="#e0f2fe" strokeWidth="2.4" strokeDasharray="6 6" className="lq-flow-dash" />
            {/* Wind Ribbons */}
            <path d="M110 44 Q152 34 192 44" fill="none" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="18 10" className="lq-flow-dash" />
            <path d="M352 38 Q396 28 438 38" fill="none" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="18 10" className="lq-flow-dash" />
          </g>
        )}

        {module === 'rocks-minerals' && (
          <g>
            {/* Glowing Amethyst & Gold Pyrite Crystal Cluster */}
            <g className="lq-float-mid" style={{ transformOrigin: '280px 76px' }}>
              <polygon points="280,26 304,58 296,118 264,118 256,58" fill="#a855f7" stroke="#f5d0fe" strokeWidth="2" />
              <polygon points="280,26 304,58 280,82 256,58" fill="#e9d5ff" opacity=".68" />
              <polygon points="244,54 260,72 256,118 232,118 228,74" fill="#7c3aed" stroke="#e9d5ff" strokeWidth="1.6" />
              <polygon points="316,52 334,74 326,118 302,118 300,72" fill="#c084fc" stroke="#f5d0fe" strokeWidth="1.6" />
              {/* Gold Pyrite Cube */}
              <polygon points="178,76 204,64 218,82 192,98" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.6" />
              <polygon points="354,74 378,62 392,80 368,96" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
            </g>
          </g>
        )}

        {module === 'weather-climate' && (
          <g>
            {/* Sun, Floating Fluffy Clouds, Rain Ribbons & Wind Swirl */}
            <circle cx="170" cy="54" r="22" fill="#fde047" className="lq-aura-pulse" />
            <g className="lq-float-slow">
              <ellipse cx="272" cy="54" rx="44" ry="18" fill="#f8fafc" />
              <circle cx="250" cy="44" r="18" fill="#ffffff" />
              <circle cx="282" cy="40" r="22" fill="#ffffff" />
              <circle cx="308" cy="50" r="15" fill="#e2e8f0" />
            </g>
            {/* Rain streaks */}
            <g stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="8 8" className="lq-flow-dash">
              <line x1="252" y1="76" x2="244" y2="108" />
              <line x1="278" y1="78" x2="270" y2="112" />
              <line x1="304" y1="76" x2="296" y2="108" />
            </g>
            {/* Brass Thermometer on the right */}
            <g transform="translate(402 44)">
              <rect x="-7" y="0" width="14" height="54" rx="7" fill="#1e293b" stroke={`url(#${id}gold)`} strokeWidth="2.4" />
              <rect x="-3" y="18" width="6" height="32" rx="3" fill="#ef4444" />
              <circle cx="0" cy="54" r="11" fill="#ef4444" stroke={`url(#${id}gold)`} strokeWidth="2.4" />
            </g>
          </g>
        )}

        {module === 'water-life' && (
          <g>
            {/* Emerald Forest Canopies & Sparkling Waterfall */}
            <g className="lq-float-slow">
              <circle cx="164" cy="76" r="28" fill="#15803d" stroke="#86efac" strokeWidth="1.5" />
              <circle cx="204" cy="64" r="32" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />
              <circle cx="364" cy="68" r="30" fill="#15803d" stroke="#86efac" strokeWidth="1.5" />
              <circle cx="404" cy="78" r="26" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.5" />
            </g>
            <path d="M262 48 Q280 56 298 48 L308 122 L252 122 Z" fill="#38bdf8" opacity=".88" />
            <path d="M272 56 L270 116 M288 56 L290 116" stroke="#e0f2fe" strokeWidth="2.6" strokeDasharray="8 8" className="lq-flow-dash" />
          </g>
        )}

        {module === 'world-nature' && (
          <g>
            {/* Three World Biomes Panorama: Glacier, Savannah Tree, Golden Dune */}
            <polygon points="104,118 158,42 214,118" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
            <polygon points="158,42 182,78 158,72 138,78" fill="#ffffff" />
            <g transform="translate(280 52)" className="lq-float-slow">
              <rect x="-4" y="28" width="8" height="38" fill="#78350f" />
              <ellipse cx="0" cy="24" rx="40" ry="14" fill="#15803d" stroke="#86efac" strokeWidth="1.5" />
            </g>
            <path d="M352 118 Q402 64 468 118 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.6" />
          </g>
        )}

        {module === 'vietnam-nature' && (
          <g>
            {/* Iconic Ha Long Limestone Karsts & Golden Star Lantern */}
            <path d="M132 114 Q146 58 176 62 Q196 66 202 114 Z" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.6" />
            <path d="M224 114 Q252 38 286 44 Q314 52 326 114 Z" fill="#115e59" stroke="#99f6e4" strokeWidth="1.8" />
            <path d="M356 114 Q376 60 404 64 Q422 70 432 114 Z" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.6" />
            {/* Shimmering Emerald Waves */}
            <path d="M96 116 Q142 108 188 116 T280 116 T372 116 T464 116" fill="none" stroke="#5eead4" strokeWidth="2.8" strokeDasharray="12 8" className="lq-flow-dash" />
            {/* Rising Golden Sun/Star */}
            <circle cx="280" cy="34" r="14" fill="#fde047" className="lq-aura-pulse" />
          </g>
        )}

        {module === 'deltas-sea' && (
          <g>
            {/* Braided River Delta Flowing into Turquoise Ocean Waves */}
            <path d="M126 118 Q210 82 280 86 T434 118" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" opacity=".82" />
            <path d="M174 118 Q242 94 280 96 T386 118" fill="none" stroke="#7dd3fc" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 8" className="lq-flow-dash" />
            {/* Sailboat Silhouette */}
            <g transform="translate(280 62)" className="lq-float-mid">
              <polygon points="0,-24 22,8 0,8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.4" />
              <polygon points="-4,-16 -18,8 -4,8" fill="#fde68a" />
              <path d="M-24 12 L24 12 L16 22 L-16 22 Z" fill="#92400e" stroke="#fde047" strokeWidth="1.4" />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}

/**
 * Handcrafted Wooden & Brass Star Treasure Chest SVG!
 * - `open={false}`: Used in QuickCheck HUD — lid bounces & emits golden light beams whenever `pulseKey` increments!
 * - `open={true}`: Used in Reward celebration — wide open overflowing with spinning brass stars & golden treasure glow!
 */
export function StarTreasureChestSvg({
  open = false,
  stars = 0,
  size = 56,
  pulseKey = 0,
}: {
  open?: boolean;
  stars?: number;
  size?: number;
  pulseKey?: number;
}) {
  const id = useSvgId();
  return (
    <svg
      key={pulseKey}
      width={size}
      height={size}
      viewBox="0 0 88 88"
      className={`block shrink-0 ${pulseKey > 0 ? 'lq-chest-bounce' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="55%" stopColor="#7c2d12" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id={`${id}beam`} cx=".5" cy=".6" r=".5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity=".95" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity=".35" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Golden Treasure Light Aura */}
      {(open || stars > 0) && (
        <ellipse cx="44" cy={open ? 34 : 44} rx={open ? 38 : 28} ry={open ? 28 : 20} fill={`url(#${id}beam)`} className="lq-aura-pulse" />
      )}

      {open ? (
        <g>
          {/* Open Lid Tilted Back */}
          <path d="M16 36 Q44 10 72 36 L68 44 L20 44 Z" fill="#451a03" stroke={`url(#${id}brass)`} strokeWidth="2.8" />
          {/* Overflowing Golden Stars & Gems */}
          <g className="lq-float-mid">
            <polygon points="44,12 47.5,21 57,21.5 49.5,27.5 52,36.5 44,31 36,36.5 38.5,27.5 31,21.5 40.5,21" fill="#fde047" stroke="#92400e" strokeWidth="1.4" />
            <polygon points="24,25 26.5,31 33,31.5 28,35.5 29.5,41.5 24,38 18.5,41.5 20,35.5 15,31.5 21.5,31" fill="#fef08a" stroke="#b45309" strokeWidth="1.1" />
            <polygon points="64,24 66.5,30 73,30.5 68,34.5 69.5,40.5 64,37 58.5,40.5 60,34.5 55,30.5 61.5,30" fill="#fbbf24" stroke="#92400e" strokeWidth="1.1" />
          </g>
          {/* Treasure Coins Mound */}
          <circle cx="34" cy="43" r="6" fill="#facc15" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="44" cy="41" r="7" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="55" cy="43" r="6" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" />
        </g>
      ) : (
        <g>
          {/* Closed Curved Lid */}
          <path d="M14 44 Q44 20 74 44 Z" fill={`url(#${id}wood)`} stroke="#331404" strokeWidth="2.2" />
          <path d="M24 34 L24 44 M64 34 L64 44" stroke={`url(#${id}brass)`} strokeWidth="5" />
          <path d="M14 44 L74 44" stroke={`url(#${id}brass)`} strokeWidth="4.2" strokeLinecap="round" />
        </g>
      )}

      {/* Chest Base Body */}
      <rect x="14" y="44" width="60" height="30" rx="6" fill={`url(#${id}wood)`} stroke="#331404" strokeWidth="2.2" />
      {/* Brass Straps */}
      <rect x="22" y="44" width="6" height="30" fill={`url(#${id}brass)`} stroke="#5c3406" strokeWidth="1" />
      <rect x="60" y="44" width="6" height="30" fill={`url(#${id}brass)`} stroke="#5c3406" strokeWidth="1" />
      {/* Center Brass Star Lockplate */}
      <rect x="36" y="40" width="16" height="17" rx="4" fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.5" />
      <polygon points="44,43 45.8,47 50,47.4 46.8,50 47.8,54 44,51.8 40.2,54 41.2,50 38,47.4 42.2,47" fill="#451a03" />
    </svg>
  );
}

/** Custom Collectible Mission Star Badge (for `start` objectives & `check` stars). */
export function StarGemSvg({ lit, size = 22 }: { lit: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className="shrink-0" aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="12.5"
        fill={lit ? '#fef3c7' : '#f3e7cb'}
        stroke={lit ? '#d97706' : '#a8834b'}
        strokeWidth="2"
      />
      <polygon
        points="14,4.5 16.7,10.3 23,11 18.2,15.3 19.6,21.5 14,18.3 8.4,21.5 9.8,15.3 5,11 11.3,10.3"
        fill={lit ? '#f59e0b' : '#c9b086'}
        stroke={lit ? '#78350f' : '#856436'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {lit && <circle cx="12" cy="11" r="1.6" fill="#fffbeb" />}
    </svg>
  );
}

/** Handcrafted Brass Combo Streak Flame icon. */
export function StreakFlameSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <path
        d="M12 2 C15 6.5 19 9.5 19 14.2 C19 18.4 15.9 21.5 12 21.5 C8.1 21.5 5 18.4 5 14.2 C5 11.2 6.8 8.4 8.6 6.8 C8.4 8.8 9.4 10 10.4 10.4 C9.8 7.5 10.6 4.4 12 2 Z"
        fill="#f97316"
        stroke="#7c2d12"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 10 C13.8 12.2 15.2 13.8 15.2 16 C15.2 18 13.8 19.4 12 19.4 C10.2 19.4 8.8 18 8.8 16 C8.8 14.3 10.1 12.6 12 10 Z"
        fill="#fde047"
      />
    </svg>
  );
}

/** Custom Wax Explorer Diploma Seal for the Reward screen. */
export function ExplorerWaxDiplomaSeal({ size = 54 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="lq-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}wax`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      {/* Twin Ribbon Tails */}
      <polygon points="22,42 16,61 26,55 31,62 32,44" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
      <polygon points="42,42 48,61 38,55 33,62 32,44" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
      {/* Scalloped Wax Seal */}
      <path
        d="M32 6 L37 9 L43 8 L46 13 L52 15 L52 21 L56 26 L53 32 L56 38 L52 43 L52 49 L46 51 L43 56 L37 55 L32 58 L27 55 L21 56 L18 51 L12 49 L12 43 L8 38 L11 32 L8 26 L12 21 L12 15 L18 13 L21 8 L27 9 Z"
        fill={`url(#${id}wax)`}
        stroke="#450a0a"
        strokeWidth="1.6"
      />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#fca5a5" strokeWidth="1.2" strokeDasharray="3 2.5" opacity=".75" />
      <polygon
        points="32,19 35.4,26.4 43.5,27.3 37.4,32.8 39.1,40.8 32,36.8 24.9,40.8 26.6,32.8 20.5,27.3 28.6,26.4"
        fill="#fef08a"
        stroke="#78350f"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** Bespoke Brass Compass Waypoint Icon for the 5-step RPG Journey Bar. */
export function WaypointIconSvg({
  step,
  done,
  active,
}: {
  step: 'start' | 'explore' | 'see' | 'world' | 'check';
  done: boolean;
  active: boolean;
}) {
  const stroke = done ? '#064e3b' : active ? '#451a03' : '#785020';
  if (done) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4.5 10.5 L8.2 14.2 L15.8 6.4" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
      {step === 'start' && (
        <polygon points="10,2.5 12.2,7.5 17.5,8.2 13.5,11.8 14.6,17 10,14.3 5.4,17 6.5,11.8 2.5,8.2 7.8,7.5" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round" />
      )}
      {step === 'explore' && (
        <g fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <path d="M3.5 5.5 C6 4.2 8.5 4.2 10 5.5 C11.5 4.2 14 4.2 16.5 5.5 V15 C14 13.8 11.5 13.8 10 15 C8.5 13.8 6 13.8 3.5 15 Z" />
          <line x1="10" y1="5.5" x2="10" y2="15" />
        </g>
      )}
      {step === 'see' && (
        <g fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <circle cx="9" cy="9" r="5" />
          <line x1="13" y1="13" x2="17" y2="17" />
        </g>
      )}
      {step === 'world' && (
        <g fill="none" stroke={stroke} strokeWidth="1.8">
          <circle cx="10" cy="10" r="6.8" />
          <ellipse cx="10" cy="10" rx="3.2" ry="6.8" />
          <line x1="3.4" y1="10" x2="16.6" y2="10" />
        </g>
      )}
      {step === 'check' && (
        <g fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <rect x="3.5" y="7.5" width="13" height="9" rx="2" />
          <path d="M3.5 7.5 Q10 2.5 16.5 7.5" />
          <circle cx="10" cy="11.5" r="1.4" fill={stroke} />
        </g>
      )}
    </svg>
  );
}

/** Custom Brass Globe & Pin SVG icons for Real World / Tour buttons. */
export function BrassGlobeSvg({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#0284c7" stroke="#fef08a" strokeWidth="1.8" />
      <path d="M5 10 Q9 6 13 9 Q10 15 6 14 Z" fill="#4ade80" />
      <path d="M14 14 Q17 12 19 15 Q17 19 14 18 Z" fill="#22c55e" />
      <ellipse cx="12" cy="12" rx="4.5" ry="9.5" fill="none" stroke="#e0f2fe" strokeWidth="1.1" opacity=".7" />
    </svg>
  );
}

export function BrassAirshipPinSvg({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <path
        d="M12 2.5 C7.6 2.5 4.5 5.6 4.5 9.8 C4.5 14.8 12 21.5 12 21.5 C12 21.5 19.5 14.8 19.5 9.8 C19.5 5.6 16.4 2.5 12 2.5 Z"
        fill="#f59e0b"
        stroke="#451a03"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="9.6" r="3.4" fill="#fffbeb" stroke="#78350f" strokeWidth="1.2" />
    </svg>
  );
}
