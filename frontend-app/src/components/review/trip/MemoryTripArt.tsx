/**
 * Handcrafted Storybook Cartographer SVG art & animations for Memory Trip (`MemoryTrip.tsx`):
 *   - Bevelled Mahogany & Riveted Brass Explorer Dispatch Cabinet (`TripCabinetFrame`)
 *   - Animated Airship & Flight-Path Intro Panorama (`TripIntroPanorama`)
 *   - Spinning Mini Brass Compass Globe (`MiniCompassGlobeSvg`) & Crimson Brass Close Stud (`TripCloseStud`)
 *   - 3 Custom Specimen Category Emblems (`LandmarkEmblemSvg`, `WonderEmblemSvg`, `ProvinceEmblemSvg`)
 *   - Bubbling Brass Memory Tube (`BrassMemoryTube`)
 *   - Sculpted Map Push-Pin (`BrassMapPinSvg`), Numbered Choice Medallion, and Orbiting Reveal Star Beacon (`RevealStarBeaconSvg`)
 *   - Golden Brass Star Rating (`TripStarSvg`), Compass Hint Icon, Wax Summary Stamp & Brass Padlock
 */
import { useId } from 'react';

function useSvgId(): string {
  return 'mt' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Bevelled mahogany & riveted brass explorer dispatch cabinet frame. */
export function TripCabinetFrame({ accent = '#d97706' }: { accent?: string }) {
  const id = useSvgId();
  return (
    <svg
      className="mt-frame-bg"
      viewBox="0 0 460 560"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}inner`}>
          <rect x="9" y="9" width="442" height="542" rx="15" />
        </clipPath>
        <filter id={`${id}wood`}>
          <feTurbulence type="fractalNoise" baseFrequency=".014 .28" numOctaves="3" seed="89" />
          <feColorMatrix values="0 0 0 0 .22 0 0 0 0 .09 0 0 0 0 .02 0 0 0 1.2 -.35" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 .44 0 0 0 0 .28 0 0 0 0 .09 0 0 0 1 0" />
        </filter>
        <linearGradient id={`${id}woodGrad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--mt-wood-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--mt-wood-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--mt-wood-lo)' }} />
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

      <rect x="1.5" y="1.5" width="457" height="557" rx="22" fill={`url(#${id}woodGrad)`} stroke="#331404" strokeWidth="2.6" />
      <rect x="2" y="2" width="456" height="556" rx="21" filter={`url(#${id}wood)`} opacity=".54" />

      <g clipPath={`url(#${id}inner)`}>
        <rect x="9" y="9" width="442" height="542" style={{ fill: 'var(--mt-mat)' }} />
        <g style={{ stroke: 'var(--mt-rule)' }} strokeWidth=".85" fill="none" opacity=".24">
          <circle cx="400" cy="480" r="105" strokeDasharray="3 4" />
          <circle cx="400" cy="480" r="64" />
          <circle cx="70" cy="80" r="76" strokeDasharray="4 5" />
        </g>
        <rect x="9" y="9" width="442" height="542" filter={`url(#${id}grain)`} opacity=".16" />
        <rect x="9" y="9" width="442" height="542" fill={`url(#${id}vig)`} />
        <rect className="mt-mat-shine" x="-110" y="0" width="48" height="580" fill="#fff7d6" opacity=".12" />
      </g>

      <rect x="9" y="9" width="442" height="542" rx="15" fill="none" stroke="#4a220b" strokeWidth="2" opacity=".76" />
      <rect x="11" y="11" width="438" height="538" rx="14" fill="none" stroke={accent} strokeWidth="1.2" opacity=".34" />

      {/* 4 Bolted Brass Corner Plates */}
      <g fill={`url(#${id}brass)`} stroke="#4e2c06" strokeWidth="1.2">
        <path d="M4 26 Q4 4 26 4 L44 4 L44 12 L26 12 Q12 12 12 26 L12 44 L4 44 Z" />
        <path d="M456 26 Q456 4 434 4 L416 4 L416 12 L434 12 Q448 12 448 26 L448 44 L456 44 Z" />
        <path d="M4 534 Q4 556 26 556 L44 556 L44 548 L26 548 Q12 548 12 534 L12 516 L4 516 Z" />
        <path d="M456 534 Q456 556 434 556 L416 556 L416 548 L434 548 Q448 548 448 534 L448 516 L456 516 Z" />
      </g>
      <g fill="#fff8d6" stroke="#633c09" strokeWidth="1">
        <circle cx="14" cy="14" r="3" />
        <circle cx="446" cy="14" r="3" />
        <circle cx="14" cy="546" r="3" />
        <circle cx="446" cy="546" r="3" />
      </g>
    </svg>
  );
}

/** Animated Storybook Airship & Golden Flight-Path Panorama for the Memory Trip Intro banner. */
export function TripIntroPanorama() {
  const id = useSvgId();
  return (
    <svg
      viewBox="0 0 420 112"
      className="block h-[108px] w-full select-none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b2447" />
          <stop offset="56%" stopColor="#125573" />
          <stop offset="100%" stopColor="#0f4748" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx=".5" cy=".5" r=".5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity=".58" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>

      <rect width="420" height="112" fill={`url(#${id}sky)`} />
      <ellipse cx="210" cy="56" rx="150" ry="52" fill={`url(#${id}sun)`} className="mt-aura-pulse" />

      {/* Subtle Etched Astrolabe Rings */}
      <g fill="none" stroke="#fde68a" strokeOpacity=".18" strokeWidth="1.2">
        <circle cx="210" cy="58" r="52" strokeDasharray="4 6" className="mt-orbit-cw" />
        <circle cx="210" cy="58" r="34" strokeDasharray="3 5" className="mt-orbit-ccw" />
      </g>

      {/* Twinkling Navigation Stars */}
      <g fill="#fef9c3">
        {[
          { x: 42, y: 20, r: 1.8, d: '0s' },
          { x: 112, y: 16, r: 1.4, d: '0.6s' },
          { x: 312, y: 18, r: 2.0, d: '0.3s' },
          { x: 378, y: 24, r: 1.6, d: '1.1s' },
          { x: 166, y: 22, r: 1.3, d: '0.9s' },
        ].map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} className="mt-twinkle" style={{ animationDelay: s.d }} />
        ))}
      </g>

      {/* Soft Drifting Clouds */}
      <g fill="#e0f2fe" opacity=".28" className="mt-cloud-drift">
        <ellipse cx="82" cy="40" rx="28" ry="8" />
        <circle cx="72" cy="35" r="10" />
        <ellipse cx="340" cy="36" rx="26" ry="7" />
        <circle cx="350" cy="31" r="9" />
      </g>

      {/* Stylized Archipelago Horizon & Sea */}
      <path d="M0 112 L0 86 Q60 72 115 86 T235 82 T348 88 L420 80 L420 112 Z" fill="#083344" />
      <path d="M24 94 Q58 76 92 94 Z" fill="#15803d" />
      <path d="M168 96 Q210 74 252 96 Z" fill="#16a34a" />
      <path d="M312 95 Q352 78 394 95 Z" fill="#15803d" />

      {/* Animated Golden Dotted Expedition Trail across the Islands */}
      <path
        d="M58 86 Q128 36 210 76 T352 82"
        fill="none"
        stroke="#fde047"
        strokeWidth="2.4"
        strokeDasharray="6 6"
        strokeLinecap="round"
        className="mt-dash-flow"
      />

      {/* Left Island Marker */}
      <circle cx="58" cy="86" r="5" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />

      {/* Center Bobbing Explorer Hot-Air Balloon */}
      <g transform="translate(210 46)" className="mt-float-mid">
        <ellipse cx="0" cy="-6" rx="18" ry="21" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
        <path d="M-8 -25 Q0 -6 -4 14 M8 -25 Q0 -6 4 14" fill="none" stroke="#fef08a" strokeWidth="2.4" />
        <line x1="-5" y1="15" x2="-4" y2="21" stroke="#fde68a" strokeWidth="1.2" />
        <line x1="5" y1="15" x2="4" y2="21" stroke="#fde68a" strokeWidth="1.2" />
        <rect x="-6" y="21" width="12" height="7" rx="2" fill={`url(#${id}brass)`} stroke="#451a03" strokeWidth="1.2" />
      </g>

      {/* Right Island Sculpted Crimson Brass Push-Pin */}
      <g transform="translate(352 74)" className="mt-float-slow">
        <path
          d="M0 10 C-6 2 -10 -3 -10 -8 A10 10 0 1 1 10 -8 C10 -3 6 2 0 10 Z"
          fill="#ef4444"
          stroke="#fef08a"
          strokeWidth="1.8"
        />
        <circle cx="0" cy="-8" r="4" fill="#fffbeb" />
      </g>
    </svg>
  );
}

/** Spinning Mini Brass Compass Globe for the top-left expedition bar. */
export function MiniCompassGlobeSvg({ size = 28 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}sea`} cx=".35" cy=".35" r=".7">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16" fill="none" stroke="#fef08a" strokeWidth="1.5" strokeDasharray="4 4" className="mt-orbit-cw" />
      <circle cx="18" cy="18" r="12.5" fill={`url(#${id}sea)`} stroke="#5c3406" strokeWidth="1.8" />
      <path d="M9 14 Q14 9 20 12 Q17 20 11 21 Z" fill="#4ade80" />
      <path d="M19 20 Q24 18 27 22 Q24 27 19 26 Z" fill="#22c55e" />
      {/* Mini Golden Pin */}
      <circle cx="21" cy="13" r="3" fill="#ef4444" stroke="#fef08a" strokeWidth="1.2" />
    </svg>
  );
}

/** Riveted crimson enamel & brass close stud (matching EarthLab & ProvinceAtlas). */
export function TripCloseStud({ size = 40 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#d99b2e" />
          <stop offset="100%" stopColor="#7a480b" />
        </linearGradient>
        <radialGradient id={`${id}ruby`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18.5" fill={`url(#${id}rim)`} stroke="#422006" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="14.2" fill={`url(#${id}ruby)`} stroke="#5c1111" strokeWidth="1.2" />
      <path d="M14.5 14.5 L25.5 25.5 M25.5 14.5 L14.5 25.5" stroke="#fff7ed" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** Three bespoke specimen category emblems (Landmarks / Wonders / Provinces). */
export function CategoryEmblemSvg({ kind, size = 22 }: { kind: 'LANDMARK' | 'WONDER' | 'PROVINCE'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className="shrink-0" aria-hidden="true">
      <circle
        cx="13"
        cy="13"
        r="11.5"
        fill={kind === 'LANDMARK' ? '#fef3c7' : kind === 'WONDER' ? '#dcfce7' : '#e0f2fe'}
        stroke={kind === 'LANDMARK' ? '#b45309' : kind === 'WONDER' ? '#047857' : '#0369a1'}
        strokeWidth="1.8"
      />
      {kind === 'LANDMARK' && (
        <g fill="#b45309" stroke="#78350f" strokeWidth="0.8">
          <polygon points="13,5.5 19.5,10.5 6.5,10.5" />
          <rect x="8.5" y="10.5" width="2.2" height="7" />
          <rect x="12" y="10.5" width="2.2" height="7" />
          <rect x="15.5" y="10.5" width="2.2" height="7" />
          <rect x="6.5" y="17.5" width="13" height="2.2" rx="0.8" />
        </g>
      )}
      {kind === 'WONDER' && (
        <g>
          <polygon points="13,5.5 19.5,18.5 6.5,18.5" fill="#10b981" stroke="#064e3b" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="13,5.5 15.5,11 13,10 10.5,11" fill="#ecfdf5" />
        </g>
      )}
      {kind === 'PROVINCE' && (
        <g fill="none" stroke="#0369a1" strokeWidth="1.7" strokeLinejoin="round">
          <polygon points="6.5,8.5 11,6.5 15,8.5 19.5,6.5 19.5,17.5 15,19.5 11,17.5 6.5,19.5" fill="#bae6fd" />
          <line x1="11" y1="6.5" x2="11" y2="17.5" />
          <line x1="15" y1="8.5" x2="15" y2="19.5" />
        </g>
      )}
    </svg>
  );
}

/** Bubbling Brass & Emerald Memory Progress Tube. */
export function BrassMemoryTube({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-xs font-black uppercase tracking-wide text-[#653e14]">
        <span>{label}</span>
        <span className="tabular-nums text-[#8a4d0e]">{pct}%</span>
      </div>
      <div
        className="relative h-4 w-full overflow-hidden rounded-full border-2 border-[#b4802a] bg-[#1a1109] shadow-inner"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
      >
        <div
          className="relative h-full rounded-full transition-[width] duration-700"
          style={{
            width: `${Math.max(pct, value > 0 ? 7 : 0)}%`,
            background: 'linear-gradient(90deg, #10b981 0%, #4ade80 56%, #fde047 100%)',
          }}
        >
          {pct > 8 && (
            <>
              <span className="mt-bubble absolute bottom-0 left-[24%] h-1.5 w-1.5 rounded-full bg-white/85" />
              <span
                className="mt-bubble absolute bottom-0 left-[66%] h-1.5 w-1.5 rounded-full bg-emerald-100/90"
                style={{ animationDelay: '0.9s' }}
              />
            </>
          )}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0.5 h-1 rounded-full bg-white/25" />
      </div>
    </div>
  );
}

/** Sculpted Crimson & Brass Map Push-Pin with expanding golden ripple ring. */
export function BrassMapPinSvg({ size = 48 }: { size?: number }) {
  const id = useSvgId();
  return (
    <div className="mt-pin-drop relative flex items-center justify-center" aria-hidden="true">
      <span className="mt-pin-ripple pointer-events-none absolute bottom-0 h-5 w-8 rounded-full border-2 border-amber-300 bg-amber-300/35" />
      <svg width={size} height={size} viewBox="0 0 48 48" className="relative drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]">
        <defs>
          <radialGradient id={`${id}head`} cx=".35" cy=".3" r=".7">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
          <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>
        <path
          d="M24 44 C24 44 10 29 10 18.5 C10 10.8 16.3 4.5 24 4.5 C31.7 4.5 38 10.8 38 18.5 C38 29 24 44 24 44 Z"
          fill={`url(#${id}head)`}
          stroke={`url(#${id}gold)`}
          strokeWidth="3"
        />
        <circle cx="24" cy="18" r="6.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.6" />
        <circle cx="24" cy="18" r="2.8" fill="#f59e0b" />
      </svg>
    </div>
  );
}

/** Orbiting Golden Astrolabe Star Beacon for revealing the true map location. */
export function RevealStarBeaconSvg({ size = 56 }: { size?: number }) {
  return (
    <div className="mt-star-pop relative flex items-center justify-center" aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 60 60" className="drop-shadow-[0_4px_10px_rgba(245,158,11,0.65)]">
        <circle cx="30" cy="30" r="26" fill="#fef08a" opacity=".28" className="mt-aura-pulse" />
        <circle cx="30" cy="30" r="23" fill="none" stroke="#fef08a" strokeWidth="2.2" strokeDasharray="6 5" className="mt-orbit-cw" />
        <circle cx="30" cy="30" r="17" fill="#fffbeb" stroke="#d97706" strokeWidth="2.6" />
        <polygon
          points="30,15 33.8,23.6 43,24.5 36,30.7 38,39.8 30,35.2 22,39.8 24,30.7 17,24.5 26.2,23.6"
          fill="#f59e0b"
          stroke="#78350f"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** Bespoke Handcrafted Golden Star Medallion for 0-3 star ratings. */
export function TripStarSvg({ lit, size = 26 }: { lit: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" className={lit ? 'mt-star-pop shrink-0' : 'shrink-0 opacity-40'} aria-hidden="true">
      <polygon
        points="15,2.5 18.7,10.5 27.5,11.4 21,17.4 22.8,26 15,21.6 7.2,26 9,17.4 2.5,11.4 11.3,10.5"
        fill={lit ? '#facc15' : '#cbd5e1'}
        stroke={lit ? '#92400e' : '#64748b'}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {lit && <circle cx="13" cy="11.5" r="2" fill="#fffbeb" />}
    </svg>
  );
}

/** Handcrafted Brass Compass Hint Icon. */
export function CompassHintSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.8" />
      <polygon points="12,5 14.4,12 12,19 9.6,12" fill="#dc2626" />
      <polygon points="12,12 14.4,12 12,19 9.6,12" fill="#1e293b" />
      <circle cx="12" cy="12" r="1.8" fill="#fef08a" />
    </svg>
  );
}

/** Slamming Crimson Wax Expedition Seal for the Summary screen. */
export function TripWaxSealSvg({ size = 56 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="mt-wax-slam shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}wax`} cx=".35" cy=".3" r=".72">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
      </defs>
      <polygon points="22,42 16,61 26,55 31,62 32,44" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
      <polygon points="42,42 48,61 38,55 33,62 32,44" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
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

/** Custom Brass Explorer Padlock for the Locked screen. */
export function BrassLockSvg({ size = 54 }: { size?: number }) {
  const id = useSvgId();
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#e5a938" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
      </defs>
      <path d="M19 27 V19 A11 11 0 0 1 41 19 V27" fill="none" stroke="#d99b2e" strokeWidth="5.5" strokeLinecap="round" />
      <rect x="13" y="25" width="34" height="27" rx="7" fill={`url(#${id}brass)`} stroke="#451a03" strokeWidth="2" />
      <circle cx="30" cy="36" r="4" fill="#451a03" />
      <path d="M28.5 38 L27.5 46 H32.5 L31.5 38 Z" fill="#451a03" />
    </svg>
  );
}
