import React, { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { useGamePrefs } from '../../utils/gamePrefs';
import { emitMaiEvent } from '../../utils/maiReactions';
import { subscribeSpaceParallax } from '../../utils/spaceParallax';
import { playSfx } from '../../utils/uiSound';
import type { BackgroundCode } from '../../services/shopApi';
import type { MapVariant } from '../HUD/StyleSwitcher';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Props = {
  mapVariant: MapVariant;
  equippedBackground: BackgroundCode | null | undefined;
  /** Only active at globe scale when no country is open so outer space stays unobstructed. */
  visible: boolean;
  /** Ambient motion & parallax (off on `low` graphics tier per ui-rules.md 9.5). */
  ambient?: boolean;
};

interface SpaceToast {
  id: number;
  text: string;
  anchor: 'moon' | 'saturn' | 'wish' | 'paw';
}

const BURST_VECTORS: ReadonlyArray<{ sx: string; sy: string; color: string; size: number }> = [
  { sx: '-38px', sy: '-30px', color: '#fef08a', size: 7 },
  { sx: '36px', sy: '-34px', color: '#ffffff', size: 6 },
  { sx: '-46px', sy: '4px', color: '#bae6fd', size: 5 },
  { sx: '46px', sy: '8px', color: '#fde047', size: 7 },
  { sx: '-30px', sy: '36px', color: '#ddd6fe', size: 6 },
  { sx: '32px', sy: '34px', color: '#fef08a', size: 5 },
  { sx: '0px', sy: '-44px', color: '#ffffff', size: 6 },
  { sx: '4px', sy: '42px', color: '#7dd3fc', size: 5 },
];

const SATURN_RING_THEMES = [
  ['#fde68a', '#fef08a', '#a5f3fc', '#c4b5fd'], // Classic gold & ice
  ['#f472b6', '#fbbf24', '#34d399', '#38bdf8'], // Rainbow prism
  ['#34d399', '#67e8f9', '#a5f3fc', '#818cf8'], // Aurora mint
  ['#fda4af', '#f472b6', '#fde68a', '#c084fc'], // Cosmic rose
] as const;

const METEOR_SHOWER = [
  { right: '18%', top: '12%', delay: '0ms', width: '150px' },
  { right: '32%', top: '8%', delay: '180ms', width: '128px' },
  { right: '10%', top: '24%', delay: '360ms', width: '140px' },
  { right: '42%', top: '16%', delay: '520ms', width: '116px' },
] as const;

const cssVars = (vars: Record<string, string>) => vars as CSSProperties;

/**
 * Interactive Space Friends floating in the open outer cosmos around Earth:
 * 1. Moon: cycles real lunar phases (Crescent -> Half -> Full -> Pink Supermoon) with fun facts
 * 2. Saturn: spins 360°, shifts ring aura colors, & throws a Rainbow Ring Party every 3rd tap
 * 3. Golden Wishing Star: shoots a glowing meteor, and every 3rd tap launches a 4-comet
 *    Meteor Shower + Secret Space-Helmet Puppy Rocket zooming across the sky!
 * 4. Secret Paw-Print Constellation: lights up in golden starlight with an expanding ripple
 */
const SpaceCelestials = React.memo(function SpaceCelestials({
  mapVariant,
  equippedBackground,
  visible,
  ambient = true,
}: Props) {
  const { t } = useTranslation('mapui');
  const { lessonMotion } = useGamePrefs();
  const allowMotion = lessonMotion || !prefersReduced();
  const uid = 'sc' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const parallaxRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [moonClicks, setMoonClicks] = useState(0);
  const [saturnClicks, setSaturnClicks] = useState(0);
  const [wishClicks, setWishClicks] = useState(0);
  const [pawLit, setPawLit] = useState(false);
  const [pawPulse, setPawPulse] = useState(0);
  const [rocketRun, setRocketRun] = useState(0);
  const [toast, setToast] = useState<SpaceToast | null>(null);

  const hiddenByTheme = mapVariant === 'dark' || equippedBackground === 'BG_CANDY';
  const active = visible && !hiddenByTheme;

  const showFact = (text: string, anchor: SpaceToast['anchor']) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, anchor });
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Near-depth mouse parallax via the shared singleton bus (zero duplicate listeners or layout reads).
  useEffect(() => {
    if (!active || !ambient || !allowMotion) return;
    return subscribeSpaceParallax((nx, ny) => {
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${(-nx * 18).toFixed(2)}px, ${(-ny * 13).toFixed(2)}px, 0)`;
      }
    });
  }, [active, ambient, allowMotion]);

  if (!active) return null;

  // 0: Crescent, 1: Half, 2: Full Moon, 3: Pink Supermoon
  const moonPhase = moonClicks % 4;
  const ringPalette = SATURN_RING_THEMES[saturnClicks % SATURN_RING_THEMES.length];
  const isRainbowParty = saturnClicks > 0 && saturnClicks % 3 === 0;
  const isMeteorShower = wishClicks > 0 && wishClicks % 3 === 0;

  const handleMoonClick = () => {
    const next = moonClicks + 1;
    setMoonClicks(next);
    const phaseIdx = next % 4;
    playSfx(phaseIdx === 3 ? 'reward' : 'select', 0.38);
    showFact(t(`space.moonFacts.${phaseIdx}`), 'moon');
    emitMaiEvent({ type: 'space', target: phaseIdx === 3 ? 'moonSuper' : 'moon' });
  };

  const handleSaturnClick = () => {
    const next = saturnClicks + 1;
    setSaturnClicks(next);
    const factIdx = (next - 1) % 3;
    playSfx(next % 3 === 0 ? 'reward' : 'pop', 0.42);
    showFact(t(`space.saturnFacts.${factIdx}`), 'saturn');
    emitMaiEvent({ type: 'space', target: next % 3 === 0 ? 'saturnParty' : 'saturn' });
  };

  const handleWishClick = () => {
    const next = wishClicks + 1;
    setWishClicks(next);
    const shower = next % 3 === 0;
    if (shower) {
      setRocketRun((r) => r + 1);
      playSfx('levelUp', 0.42);
    } else {
      playSfx('reward', 0.34);
    }
    showFact(t(`space.wishFacts.${(next - 1) % 3}`), 'wish');
    emitMaiEvent({ type: 'space', target: shower ? 'rocket' : 'wish' });
  };

  const handlePawClick = () => {
    setPawLit(true);
    setPawPulse((n) => n + 1);
    playSfx('reward', 0.44);
    showFact(t('space.pawFound'), 'paw');
    emitMaiEvent({ type: 'space', target: 'paw' });
  };

  const toastPositionClass: Record<SpaceToast['anchor'], string> = {
    moon: 'right-[14%] top-[30%] translate-x-1/4',
    saturn: 'left-[14%] top-[69%]',
    wish: 'right-[22%] top-[22%] translate-x-1/4',
    paw: 'right-[19%] bottom-[27%] translate-x-1/4',
  };

  return (
    <div
      ref={parallaxRef}
      className={`pointer-events-none absolute inset-0 z-[5] hidden overflow-hidden sm:block will-change-transform ${
        lessonMotion ? 'lesson-motion' : ''
      } ${ambient ? '' : 'space-calm'}`}
    >
      {/* ── 1. Interactive Moon (cycles Crescent -> Half -> Full -> Pink Supermoon) ── */}
      <button
        type="button"
        onClick={handleMoonClick}
        aria-label={t('space.moon')}
        title={t('space.moon')}
        className="pointer-events-auto absolute right-[15%] top-[18%] flex h-16 w-16 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
      >
        <span
          key={moonClicks}
          aria-hidden="true"
          className={`block h-14 w-14 ${moonClicks > 0 ? 'pft-essential space-moon-wink' : 'space-float-slow'}`}
        >
          <svg viewBox="-36 -36 72 72" className="h-full w-full overflow-visible">
            <defs>
              <radialGradient id={`${uid}-moon`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor={moonPhase === 3 ? '#fff1f2' : '#fffbeb'} />
                <stop offset="58%" stopColor={moonPhase === 3 ? '#fbcfe8' : '#fef08a'} />
                <stop offset="100%" stopColor={moonPhase === 3 ? '#f472b6' : '#f59e0b'} />
              </radialGradient>
            </defs>
            <circle
              cx="0"
              cy="0"
              r={moonPhase === 3 ? 34 : 30}
              fill={moonPhase === 3 ? '#f472b6' : '#fef08a'}
              opacity={moonPhase >= 2 ? 0.28 : 0.16}
            />
            {moonPhase === 0 && (
              <path d="M 8 -24 A 24 24 0 1 0 24 14 A 19 19 0 1 1 8 -24 Z" fill={`url(#${uid}-moon)`} />
            )}
            {moonPhase === 1 && (
              <>
                <circle cx="0" cy="0" r="22" fill="#1e293b" opacity="0.45" />
                <path d="M 0 -22 A 22 22 0 0 0 0 22 Z" fill={`url(#${uid}-moon)`} />
              </>
            )}
            {moonPhase >= 2 && (
              <circle cx="0" cy="0" r={moonPhase === 3 ? 25 : 22} fill={`url(#${uid}-moon)`} />
            )}
            {/* Craters */}
            <circle cx="-10" cy="-2" r="3.4" fill={moonPhase === 3 ? '#db2777' : '#d97706'} opacity="0.26" />
            <circle cx="-4" cy="11" r="2.2" fill={moonPhase === 3 ? '#db2777' : '#d97706'} opacity="0.22" />
            {moonPhase >= 2 && (
              <>
                <circle cx="9" cy="-7" r="4.2" fill={moonPhase === 3 ? '#db2777' : '#d97706'} opacity="0.2" />
                <circle cx="8" cy="9" r="2.8" fill={moonPhase === 3 ? '#db2777' : '#d97706'} opacity="0.18" />
              </>
            )}
            <circle cx="-6" cy="-12" r="1.8" fill="#ffffff" opacity="0.55" />
          </svg>
        </span>
        {moonClicks > 0 && (
          <>
            <span
              key={`mr-${moonClicks}`}
              aria-hidden="true"
              className="pft-essential space-ripple-ring pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-2 border-amber-200/80"
            />
            {BURST_VECTORS.map((v, i) => (
              <span
                key={`m-${moonClicks}-${i}`}
                aria-hidden="true"
                className="pft-essential space-burst-spark pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                style={{
                  ...cssVars({ '--sx': v.sx, '--sy': v.sy }),
                  width: `${v.size}px`,
                  height: `${v.size}px`,
                  background: moonPhase === 3 && i % 2 === 0 ? '#f9a8d4' : v.color,
                  boxShadow: `0 0 8px ${v.color}`,
                }}
              />
            ))}
          </>
        )}
      </button>

      {/* ── 2. Interactive Saturn (360° spin + color-shifting rings + Rainbow Party on 3rd tap) ── */}
      <button
        type="button"
        onClick={handleSaturnClick}
        aria-label={t('space.saturn')}
        title={t('space.saturn')}
        className="pointer-events-auto absolute left-[12%] top-[55%] flex h-20 w-24 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300/80"
      >
        <span
          key={saturnClicks}
          aria-hidden="true"
          className={`block h-16 w-20 ${saturnClicks > 0 ? 'pft-essential space-saturn-spin' : 'space-float-slow'}`}
        >
          <svg viewBox="-46 -32 92 64" className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id={`${uid}-saturn`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="48%" stopColor="#c4b5fd" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={ringPalette[0]} stopOpacity="0.25" />
                <stop offset="35%" stopColor={ringPalette[1]} stopOpacity="0.95" />
                <stop offset="68%" stopColor={ringPalette[2]} stopOpacity="0.92" />
                <stop offset="100%" stopColor={ringPalette[3]} stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <circle cx="0" cy="0" r={isRainbowParty ? 34 : 28} fill={ringPalette[1]} opacity={isRainbowParty ? 0.25 : 0.14} />
            <path d="M -38 7 A 39 11 -16 0 1 38 -7" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="5.5" strokeLinecap="round" opacity="0.58" />
            <circle cx="0" cy="0" r="20" fill={`url(#${uid}-saturn)`} />
            <path d="M -18 -4 Q 0 -10, 18 -3" fill="none" stroke="#fffbeb" strokeWidth="2.5" opacity="0.45" />
            <path d="M -17 6 Q 0 1, 17 7" fill="none" stroke="#6366f1" strokeWidth="2.2" opacity="0.32" />
            <path d="M -38 7 A 39 11 -16 0 0 38 -7" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="6" strokeLinecap="round" />
            {/* Tiny Titan moonlet riding Saturn's ring edge */}
            <circle cx="34" cy="-9" r="3.2" fill="#fef08a" stroke="#78350f" strokeWidth="0.9" />
          </svg>
        </span>
        {saturnClicks > 0 && (
          <>
            <span
              key={`sr-${saturnClicks}`}
              aria-hidden="true"
              className="pft-essential space-ripple-ring pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 rounded-full border-2 border-violet-300/80"
            />
            {BURST_VECTORS.map((v, i) => (
              <span
                key={`s-${saturnClicks}-${i}`}
                aria-hidden="true"
                className="pft-essential space-burst-spark pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                style={{
                  ...cssVars({ '--sx': v.sx, '--sy': v.sy }),
                  width: `${isRainbowParty ? v.size + 2 : v.size}px`,
                  height: `${isRainbowParty ? v.size + 2 : v.size}px`,
                  background: ringPalette[i % ringPalette.length],
                  boxShadow: `0 0 10px ${ringPalette[i % ringPalette.length]}`,
                }}
              />
            ))}
          </>
        )}
      </button>

      {/* ── 3. Interactive Golden Wishing Star (meteor + 3rd-tap Meteor Shower & Space-Puppy Rocket!) ── */}
      <button
        type="button"
        onClick={handleWishClick}
        aria-label={t('space.wishStar')}
        title={t('space.wishStar')}
        className="pointer-events-auto absolute right-[23%] top-[12%] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
      >
        <span aria-hidden="true" className="space-twinkle-a block h-7 w-7">
          <svg viewBox="0 0 32 32" className="h-full w-full drop-shadow-[0_0_8px_rgba(254,240,138,0.9)]">
            <circle cx="16" cy="16" r="10" fill="#fef08a" opacity="0.28" />
            <path d="M 16 2 L 19 13 L 30 16 L 19 19 L 16 30 L 13 19 L 2 16 L 13 13 Z" fill="#fffbeb" />
          </svg>
        </span>
        {wishClicks > 0 && !isMeteorShower && (
          <span
            key={`wish-${wishClicks}`}
            aria-hidden="true"
            className="pft-essential space-wish-streak pointer-events-none absolute right-2 top-5 block h-1.5 w-36 origin-right -rotate-[26deg] rounded-full bg-gradient-to-r from-white via-amber-200 to-transparent shadow-[0_0_12px_#fef08a]"
          />
        )}
      </button>

      {/* Full 4-Comet Meteor Shower on every 3rd Wish Star click */}
      {isMeteorShower &&
        METEOR_SHOWER.map((m, idx) => (
          <span
            key={`shower-${wishClicks}-${idx}`}
            aria-hidden="true"
            className="pft-essential space-wish-streak pointer-events-none absolute block h-1.5 origin-right -rotate-[26deg] rounded-full bg-gradient-to-r from-white via-cyan-200 to-transparent shadow-[0_0_14px_#fde047]"
            style={{ right: m.right, top: m.top, width: m.width, animationDelay: m.delay }}
          />
        ))}

      {/* Secret Space-Helmet Puppy Rocket zooming across the sky on every 3rd Wish Star click! */}
      {rocketRun > 0 && (
        <div
          key={`rocket-${rocketRun}`}
          aria-hidden="true"
          className="pft-essential space-rocket-zip pointer-events-none absolute left-0 top-[24%] h-14 w-24"
        >
          <svg viewBox="0 0 112 64" className="h-full w-full drop-shadow-[0_4px_12px_rgba(250,204,21,0.55)]">
            {/* Rocket flame */}
            <path d="M 20 32 L 2 24 L 10 32 L 2 40 Z" fill="#f97316" />
            <path d="M 22 32 L 8 27 L 13 32 L 8 37 Z" fill="#fef08a" />
            {/* Fins */}
            <path d="M 28 20 L 42 22 L 32 10 Z" fill="#ef4444" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
            <path d="M 28 44 L 42 42 L 32 54 Z" fill="#ef4444" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
            {/* Rocket hull */}
            <path d="M 24 22 C 42 14, 72 16, 94 32 C 72 48, 42 50, 24 42 Z" fill="#fffbeb" stroke="#451a03" strokeWidth="2.4" strokeLinejoin="round" />
            {/* Red nose cone */}
            <path d="M 74 22 C 82 25, 89 28, 94 32 C 89 36, 82 39, 74 42 Z" fill="#ef4444" stroke="#451a03" strokeWidth="2" />
            {/* Porthole with cute Paws puppy ears! */}
            <circle cx="54" cy="32" r="11" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2.2" />
            <ellipse cx="48" cy="29" rx="3" ry="5" fill="#d97706" transform="rotate(-18 48 29)" />
            <ellipse cx="60" cy="29" rx="3" ry="5" fill="#d97706" transform="rotate(18 60 29)" />
            <circle cx="54" cy="32" r="6" fill="#fde68a" />
            <circle cx="52" cy="31" r="1.2" fill="#0f172a" />
            <circle cx="56" cy="31" r="1.2" fill="#0f172a" />
            <ellipse cx="54" cy="33.5" rx="1.6" ry="1.1" fill="#451a03" />
          </svg>
        </div>
      )}

      {/* ── 4. Clickable Secret Paw-Print Constellation (lower-right sky!) ── */}
      <button
        type="button"
        onClick={handlePawClick}
        aria-label={t('space.pawConstellation')}
        title={t('space.pawConstellation')}
        className="pointer-events-auto absolute bottom-[18%] right-[19%] flex h-20 w-20 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
      >
        <span
          key={pawPulse}
          aria-hidden="true"
          className={`block h-16 w-16 ${pawPulse > 0 ? 'pft-essential space-paw-glow' : ''}`}
        >
          <svg viewBox="0 0 74 62" className="h-full w-full overflow-visible">
            <g
              stroke={pawLit ? '#fef08a' : '#bae6fd'}
              strokeWidth={pawLit ? 1.8 : 1.2}
              strokeDasharray={pawLit ? 'none' : '3 4'}
              opacity={pawLit ? 0.95 : 0.34}
              fill="none"
            >
              <polygon points="24,26 44,24 52,42 34,52 16,42" />
              <line x1="12" y1="14" x2="24" y2="26" />
              <line x1="28" y1="6" x2="34" y2="24" />
              <line x1="46" y1="8" x2="44" y2="24" />
              <line x1="60" y1="18" x2="50" y2="32" />
            </g>
            {[
              [24, 26], [44, 24], [52, 42], [34, 52], [16, 42],
              [12, 14], [28, 6], [46, 8], [60, 18],
            ].map(([cx, cy], i) => (
              <circle
                key={`paw-${i}`}
                cx={cx}
                cy={cy}
                r={pawLit ? (i >= 5 ? 3.2 : 2.5) : i >= 5 ? 2.3 : 1.8}
                fill={pawLit ? '#fef08a' : '#fde68a'}
                opacity={pawLit ? 1 : 0.45}
              />
            ))}
          </svg>
        </span>
        {pawPulse > 0 && (
          <span
            key={`pr-${pawPulse}`}
            aria-hidden="true"
            className="pft-essential space-ripple-ring pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 rounded-full border-2 border-amber-300/90"
          />
        )}
      </button>

      {/* ── Floating Starlight Fun-Fact Pill (WCAG AA high contrast, >=14px text-sm) ── */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`pft-essential space-pill-pop pointer-events-none absolute max-w-[260px] rounded-2xl border-2 border-amber-300/70 bg-slate-950/90 px-3.5 py-2 text-center text-sm font-bold leading-snug text-amber-50 shadow-[0_8px_24px_rgba(0,0,0,0.55)] ${toastPositionClass[toast.anchor]}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
});

export default SpaceCelestials;
