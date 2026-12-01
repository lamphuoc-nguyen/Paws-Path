import type { CSSProperties } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import './playFlightTransition.css';

export type FlightPhase = 'idle' | 'flying' | 'revealing';

interface PlayFlightTransitionProps {
  /** Active phase of the Play Now fly-across transition. Hidden when `'idle'`. */
  phase: FlightPhase;
  /** Respects the player's Graphics setting (skips extra cloud puffs on `'low'`). */
  lowGraphics?: boolean;
}

const cssVars = (vars: Record<string, string>) => vars as CSSProperties;

/** Billowing cumulus cloud bank rolling across behind the biplane's wings. */
const CLOUD_BANKS = [
  { x: '6vw', y: '56vh', w: 290, op: '0.94', delay: '0.02s', dur: '0.98s' },
  { x: '22vw', y: '44vh', w: 340, op: '0.96', delay: '0.09s', dur: '1.04s' },
  { x: '42vw', y: '34vh', w: 380, op: '0.96', delay: '0.16s', dur: '1.06s' },
  { x: '34vw', y: '62vh', w: 310, op: '0.88', delay: '0.13s', dur: '1.02s' },
  { x: '62vw', y: '24vh', w: 350, op: '0.94', delay: '0.24s', dur: '1.04s' },
  { x: '58vw', y: '50vh', w: 300, op: '0.85', delay: '0.22s', dur: '1.00s' },
  { x: '80vw', y: '14vh', w: 320, op: '0.90', delay: '0.32s', dur: '0.98s' },
] as const;

/** Golden 4-point compass stars sparkling along the diagonal takeoff arc. */
const SPARKLES = [
  { left: '16%', top: '64%', size: 22, delay: '0.14s' },
  { left: '29%', top: '55%', size: 28, delay: '0.23s' },
  { left: '44%', top: '46%', size: 24, delay: '0.32s' },
  { left: '57%', top: '39%', size: 30, delay: '0.41s' },
  { left: '71%', top: '31%', size: 22, delay: '0.50s' },
  { left: '84%', top: '23%', size: 26, delay: '0.59s' },
] as const;

function CloudPuffSvg({ width }: { width: number }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `pft-cld-${uid}`;
  return (
    <svg width={width} height={Math.round(width * 0.54)} viewBox="0 0 260 140" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f1f7ff" />
          <stop offset="100%" stopColor="#cfe3fa" />
        </linearGradient>
      </defs>
      <path
        d="M46 116 H212 C234 116 248 100 248 82 C248 64 234 51 215 51 C212 31 194 16 171 16 C153 16 138 25 130 39 C122 28 108 22 93 22 C69 22 50 40 48 62 C27 65 12 80 12 96 C12 108 26 116 46 116 Z"
        fill={`url(#${gradId})`}
      />
      {/* Warm golden sunlit top rim */}
      <path
        d="M66 56 C72 38 92 27 112 32 M140 38 C149 23 172 19 191 29"
        stroke="#fffbeb"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.88"
      />
    </svg>
  );
}

function CompassSparkleSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M14 1 L17 11 L27 14 L17 17 L14 27 L11 17 L1 14 L11 11 Z"
        fill="#fef08a"
        stroke="#f59e0b"
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="2.6" fill="#ffffff" />
    </svg>
  );
}

/**
 * Handcrafted Paws & Path Explorer Biplane — cream & crimson vintage expedition plane
 * with riveted brass engine cowling, spinning propeller, waving golden explorer scarf,
 * and a paw-print crest on the tail fin.
 */
export function ExplorerBiplaneSvg() {
  const uid = useId().replace(/:/g, '');
  const bodyGrad = `pft-body-${uid}`;
  const redGrad = `pft-red-${uid}`;
  const brassGrad = `pft-brass-${uid}`;
  const wingGrad = `pft-wing-${uid}`;

  return (
    <svg viewBox="0 0 320 170" fill="none" className="pft-plane-bob" aria-hidden="true">
      <defs>
        <linearGradient id={bodyGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="56%" stopColor="#f8e6ba" />
          <stop offset="100%" stopColor="#d9b267" />
        </linearGradient>
        <linearGradient id={redGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="48%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id={brassGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="48%" stopColor="#d99a2b" />
          <stop offset="100%" stopColor="#78460e" />
        </linearGradient>
        <linearGradient id={wingGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#e8c882" />
        </linearGradient>
      </defs>

      {/* Speed slipstream streaks trailing behind tail */}
      <g stroke="#ffffff" strokeLinecap="round" opacity="0.72">
        <line x1="6" y1="56" x2="48" y2="56" strokeWidth="3.5" />
        <line x1="16" y1="90" x2="54" y2="90" strokeWidth="2.5" opacity="0.6" />
        <line x1="2" y1="118" x2="66" y2="118" strokeWidth="3" opacity="0.55" />
      </g>

      {/* Back far wing (upper-left perspective) */}
      <path
        d="M156 54 L232 34 C244 31 254 38 249 48 L194 68 Z"
        fill={`url(#${wingGrad})`}
        stroke="#78460e"
        strokeWidth="2.2"
      />
      <path d="M214 39 L236 33 L244 43 L222 49 Z" fill={`url(#${redGrad})`} />

      {/* Vertical tail fin with golden Paws & Path paw-print crest */}
      <path
        d="M52 84 L62 34 C65 24 80 22 90 32 L116 74 Z"
        fill={`url(#${redGrad})`}
        stroke="#7f1d1d"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Paw emblem on tail fin */}
      <g fill="#fef08a" opacity="0.95">
        <ellipse cx="78" cy="59" rx="7.5" ry="6" />
        <circle cx="71" cy="49" r="3" />
        <circle cx="78" cy="46" r="3.1" />
        <circle cx="85" cy="49" r="3" />
      </g>

      {/* Horizontal rear stabilizer */}
      <path
        d="M46 84 L96 74 L106 88 L56 96 Z"
        fill={`url(#${wingGrad})`}
        stroke="#78460e"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Undercarriage wheel struts & vintage rubber tire */}
      <g>
        <path d="M188 118 L206 148 M224 116 L210 148" stroke="#78460e" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="208" cy="150" r="14" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
        <circle cx="208" cy="150" r="7" fill={`url(#${brassGrad})`} stroke="#78460e" strokeWidth="1.5" />
        <circle cx="208" cy="150" r="2.2" fill="#fffbeb" />
      </g>

      {/* Explorer pilot in open cockpit + waving golden scarf */}
      <g>
        {/* Waving silk scarf */}
        <path
          className="pft-scarf"
          d="M150 66 C135 58 118 62 104 54 C114 68 128 73 148 72 Z"
          fill="#facc15"
          stroke="#b45309"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Leather aviator helmet & goggles */}
        <circle cx="163" cy="59" r="12.5" fill="#7c3f16" stroke="#451a03" strokeWidth="2" />
        <ellipse cx="171" cy="58" rx="6" ry="4.5" fill="#bae6fd" stroke={`url(#${brassGrad})`} strokeWidth="2.4" />
        <path d="M168 56 L172 55" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Main cream fuselage */}
      <path
        d="M58 84 C98 70 162 63 222 65 L258 70 C272 72 280 81 280 94 C280 107 271 116 256 118 L208 122 C148 125 94 114 58 98 C50 94 50 87 58 84 Z"
        fill={`url(#${bodyGrad})`}
        stroke="#78460e"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Crimson fuselage racing stripe */}
      <path
        d="M64 90 C114 82 182 81 254 84 L254 98 C184 96 116 97 64 96 Z"
        fill={`url(#${redGrad})`}
      />
      <path
        d="M68 89 C118 82 184 81 252 84"
        stroke="#fef08a"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Cockpit coaming & curved windshield */}
      <path
        d="M144 68 Q165 60 184 68"
        stroke="#451a03"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M174 66 L186 52 L192 66 Z"
        fill="#e0f2fe"
        fillOpacity="0.82"
        stroke={`url(#${brassGrad})`}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Riveted brass engine cowling */}
      <path
        d="M248 69 L262 71 C275 73 282 82 282 94 C282 106 274 115 260 117 L246 119 C252 103 252 85 248 69 Z"
        fill={`url(#${brassGrad})`}
        stroke="#5c3308"
        strokeWidth="2.4"
      />
      <circle cx="256" cy="80" r="1.8" fill="#fef9c3" />
      <circle cx="258" cy="94" r="1.8" fill="#fef9c3" />
      <circle cx="256" cy="108" r="1.8" fill="#fef9c3" />

      {/* Lower foreground biplane wing + mahogany wing struts */}
      <g>
        <line x1="196" y1="62" x2="188" y2="104" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="224" y1="54" x2="218" y2="102" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M142 105 L234 94 C248 93 255 103 245 112 L152 124 C138 126 131 107 142 105 Z"
          fill={`url(#${wingGrad})`}
          stroke="#78460e"
          strokeWidth="2.4"
        />
        {/* Wing crimson stripe + green wingtip beacon */}
        <path d="M150 111 L236 100 L234 107 L150 118 Z" fill={`url(#${redGrad})`} />
        <circle cx="143" cy="113" r="4" fill="#34d399" stroke="#065f46" strokeWidth="1.2" />
      </g>

      {/* Spinning propeller motion-blur disc + twin brass blades + nose spinner */}
      <g>
        <ellipse cx="290" cy="94" rx="7" ry="44" fill="#ffffff" fillOpacity="0.34" stroke="#fef08a" strokeOpacity="0.55" strokeWidth="1.5" />
        <g className="pft-prop-blade">
          <ellipse cx="290" cy="64" rx="4.5" ry="26" fill={`url(#${brassGrad})`} stroke="#5c3308" strokeWidth="1.5" />
          <ellipse cx="290" cy="124" rx="4.5" ry="26" fill={`url(#${brassGrad})`} stroke="#5c3308" strokeWidth="1.5" />
        </g>
        <path
          d="M278 83 C292 84 302 89 302 94 C302 99 292 104 278 105 Z"
          fill={`url(#${redGrad})`}
          stroke="#7f1d1d"
          strokeWidth="2"
        />
        <ellipse cx="291" cy="91" rx="4" ry="2" fill="#fecaca" opacity="0.8" />
      </g>
    </svg>
  );
}

/**
 * Full-screen Explorer Biplane fly-across transition triggered when pressing "Play Now" in the Lobby.
 * Sweeps diagonally from bottom-left to top-right with billowing clouds, contrails, and compass stars,
 * clearing smoothly right as the Globe HUD features spring into view.
 */
export default function PlayFlightTransition({ phase, lowGraphics = false }: PlayFlightTransitionProps) {
  const { t } = useTranslation('mapui');
  const routeMaskId = `pft-rmask-${useId().replace(/:/g, '')}`;
  if (phase === 'idle') return null;

  return (
    <div className="pft-root pft-essential">
      {/* Screen-reader takeoff announcement (kept outside aria-hidden visuals) */}
      <p className="sr-only" role="status" aria-live="polite">
        {t('flight.takingOff')}
      </p>

      <div aria-hidden="true" className="absolute inset-0">
        {/* Soft sunlit sky-wash veil */}
        <div className={`pft-sky-veil ${lowGraphics ? 'pft-sky-veil-low' : ''}`} />

        {/* Curved cartographer's dashed flight route & twin wingtip contrails (revealed progressively behind the plane) */}
        <svg className="pft-route-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <mask id={routeMaskId}>
              <path
                className="pft-contrail-path"
                d="M -150 750 Q 500 520 1635 120"
                stroke="#ffffff"
                strokeWidth="24"
              />
            </mask>
          </defs>
          {!lowGraphics && (
            <>
              <path
                className="pft-contrail-path"
                d="M -160 725 Q 480 495 1620 95"
                stroke="rgba(255, 255, 255, 0.78)"
                strokeWidth="26"
              />
              <path
                className="pft-contrail-path"
                d="M -140 775 Q 520 545 1650 145"
                stroke="rgba(254, 249, 195, 0.55)"
                strokeWidth="16"
              />
            </>
          )}
          <path
            className="pft-dashed-route"
            mask={`url(#${routeMaskId})`}
            d="M -150 750 Q 500 520 1635 120"
          />
        </svg>

        {/* Billowing cloud banks sweeping behind the wings (skipped on low graphics) */}
        {!lowGraphics &&
          CLOUD_BANKS.map((c, idx) => (
            <div
              key={idx}
              className="pft-cloud-puff"
              style={cssVars({
                '--pft-x0': c.x,
                '--pft-y0': c.y,
                '--pft-op': c.op,
                '--pft-delay': c.delay,
                '--pft-dur': c.dur,
              })}
            >
              <CloudPuffSvg width={c.w} />
            </div>
          ))}

        {/* Golden compass sparkles along the takeoff wake */}
        {SPARKLES.map((s, idx) => (
          <div
            key={idx}
            className="pft-sparkle"
            style={{
              left: s.left,
              top: s.top,
              ...cssVars({ '--pft-delay': s.delay }),
            }}
          >
            <CompassSparkleSvg size={s.size} />
          </div>
        ))}

        {/* Hero Explorer Biplane sweeping across the viewport */}
        <div className="pft-plane-carrier">
          <ExplorerBiplaneSvg />
        </div>

        {/* Thematic Boarding Ribbon announcing departure */}
        <div className="pft-banner">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]" />
          <span className="font-display tracking-wide">{t('flight.takingOff')}</span>
        </div>
      </div>
    </div>
  );
}
