import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Snowflake, Sun } from 'lucide-react';
import { UI_THEMES, useUiTheme, useUiThemeChangeCount, type UiThemeId } from '../../utils/uiTheme';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import GameIcon from '../HUD/skin/GameIcon';

const cssVars = (vars: Record<string, string>) => vars as CSSProperties;

/** Deterministic layered snowflakes for the Polar Aurora Winter UI theme. */
const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => {
  const left = `${(i * 37 + 5) % 98}%`;
  const size = 3 + (i % 4) * 2; // 3px, 5px, 7px, 9px
  const dur = `${7.5 + (i % 6) * 1.9}s`;
  const delay = `-${((i * 1.37) % 12).toFixed(2)}s`;
  const sway = `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 9)}px`;
  const op = (0.45 + (i % 4) * 0.14).toFixed(2);
  return { left, size, dur, delay, sway, op };
});

/** Illustrated miniature theme preview artwork for the Settings Theme Selector cards. */
function ThemePreviewArt({ id }: { id: UiThemeId }) {
  const uid = useId().replace(/:/g, '');
  if (id === 'winter') {
    const skyId = `thm-wsky-${uid}`;
    const aurId = `thm-waur-${uid}`;
    return (
      <svg viewBox="0 0 220 92" preserveAspectRatio="xMidYMid slice" className="block h-[76px] w-full" aria-hidden="true">
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071936" />
            <stop offset="56%" stopColor="#0e3866" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={aurId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="32%" stopColor="#2dd4bf" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#7dd3fc" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="220" height="92" fill={`url(#${skyId})`} />
        {/* Shimmering Northern Lights ribbon */}
        <path
          d="M-8 32 Q46 8 98 28 T228 18 L228 42 Q166 52 104 38 T-8 46 Z"
          fill={`url(#${aurId})`}
        />
        {/* Crisp twinkling stars */}
        <circle cx="28" cy="16" r="1.4" fill="#ffffff" />
        <circle cx="72" cy="11" r="1.2" fill="#e0f2fe" />
        <circle cx="152" cy="14" r="1.6" fill="#ffffff" />
        <circle cx="192" cy="22" r="1.2" fill="#bae6fd" />
        {/* Snowy mountain peaks */}
        <polygon points="0,92 48,38 96,92" fill="#0c2d5c" />
        <polygon points="48,38 35,54 44,52 50,58 56,51 61,54" fill="#f0f9ff" />
        <polygon points="62,92 128,28 192,92" fill="#133d73" />
        <polygon points="128,28 109,48 122,45 130,52 138,44 147,48" fill="#ffffff" />
        <polygon points="146,92 194,44 236,92" fill="#0a2448" />
        <polygon points="194,44 182,58 193,55 203,59" fill="#e0f2fe" />
        {/* Frosted crystal snow bank & snowflakes */}
        <path d="M0 78 Q55 68 112 76 T220 74 L220 92 L0 92 Z" fill="#eef7ff" />
        <circle cx="44" cy="30" r="2.2" fill="#ffffff" opacity="0.9" />
        <circle cx="96" cy="48" r="1.8" fill="#e0f2fe" opacity="0.85" />
        <circle cx="164" cy="36" r="2.4" fill="#ffffff" opacity="0.9" />
        <circle cx="182" cy="60" r="1.6" fill="#bae6fd" opacity="0.85" />
      </svg>
    );
  }

  const skyId = `thm-csky-${uid}`;
  return (
    <svg viewBox="0 0 220 92" className="block h-[76px] w-full" aria-hidden="true">
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a6e" />
          <stop offset="58%" stopColor="#7c441e" />
          <stop offset="100%" stopColor="#f5c26b" />
        </linearGradient>
      </defs>
      <rect width="220" height="92" fill={`url(#${skyId})`} />
      {/* Warm expedition sun */}
      <circle cx="164" cy="34" r="18" fill="#fef08a" opacity="0.92" />
      <circle cx="164" cy="34" r="26" fill="#fde047" opacity="0.22" />
      {/* Rolling storybook golden hills */}
      <path d="M0 64 Q60 36 122 58 T220 50 L220 92 L0 92 Z" fill="#8c4d1f" />
      <path d="M0 74 Q74 54 148 72 T220 68 L220 92 L0 92 Z" fill="#5f2f0e" />
      {/* Mini brass compass rose medallion */}
      <g transform="translate(48 44)">
        <circle cx="0" cy="0" r="18" fill="#f9ebc9" stroke="#eab308" strokeWidth="3" />
        <polygon points="0,-12 4,0 0,-2 -4,0" fill="#dc2626" />
        <polygon points="0,12 4,0 0,2 -4,0" fill="#1e3a8a" />
        <circle cx="0" cy="0" r="3" fill="#eab308" />
      </g>
    </svg>
  );
}

/**
 * Illustrated 2-card UI Theme Selector bay for the Airship Settings Control Deck.
 */
export function ThemeSelectorCards() {
  const { t } = useTranslation('mapui');
  const [theme, setTheme] = useUiTheme();
  const headingId = useId();

  return (
    <section role="group" aria-labelledby={headingId} className="air-bay">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id={headingId} className="air-bay-label">
          {theme === 'winter' ? (
            <Snowflake className="h-4 w-4 text-sky-300" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
          )}
          <span>{t('theme.heading')}</span>
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {UI_THEMES.map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (!active) {
                  playSfx('equip', 0.45);
                  setTheme(item.id);
                }
              }}
              className="thm-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
            >
              <span className="relative block w-full overflow-hidden">
                <ThemePreviewArt id={item.id} />
                {active && (
                  <span className="absolute right-1.5 top-1.5 drop-shadow">
                    <GameIcon name="checked" size={20} />
                  </span>
                )}
              </span>

              <span className="flex items-center justify-between gap-2 px-2.5 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-display text-xs font-extrabold leading-snug text-amber-50">
                    {t(`theme.options.${item.id}.name`)}
                  </span>
                  <span className="block truncate text-xs font-semibold text-slate-300/85">
                    {t(`theme.options.${item.id}.tag`)}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
                  {item.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-3 w-3 rounded-full border border-white/50"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Compact Theme Picker pill + popover for the Lobby Top Bar, letting players switch
 * between Classic Explorer and Polar Aurora Winter right from the Lobby.
 */
export function LobbyThemeButton() {
  const { t } = useTranslation('mapui');
  const [theme, setTheme] = useUiTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${t('theme.heading')}: ${t(`theme.options.${theme}.name`)}`}
        title={t('theme.heading')}
        onClick={() => {
          playUiSound('click', 0.3);
          setOpen((v) => !v);
        }}
        className="thm-lobby-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        {theme === 'winter' ? (
          <Snowflake className="h-4 w-4 shrink-0 text-sky-200" aria-hidden="true" />
        ) : (
          <Sun className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        )}
        <span className="hidden xl:inline">{t(`theme.options.${theme}.short`)}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t('theme.heading')}
          className="pft-essential tr-modal-card-in absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border-2 border-sky-300/60 bg-[#0b1936]/96 p-2.5 shadow-[0_18px_36px_rgba(2,8,24,0.72)] backdrop-blur-md"
        >
          <p className="mb-2 px-1 font-display text-xs font-black uppercase tracking-wider text-sky-200">
            {t('theme.heading')}
          </p>
          <div className="flex flex-col gap-2">
            {UI_THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    if (!active) {
                      playSfx('equip', 0.45);
                      setTheme(item.id);
                    }
                    setOpen(false);
                  }}
                  className="thm-card w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <div className="flex items-center gap-2.5 p-2">
                    <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-white/25">
                      <ThemePreviewArt id={item.id} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-sm font-extrabold leading-snug text-amber-50">
                        {t(`theme.options.${item.id}.name`)}
                      </span>
                      <span className="block truncate text-xs font-semibold text-slate-300/85">
                        {t(`theme.options.${item.id}.tag`)}
                      </span>
                    </span>
                    {active && <GameIcon name="checked" size={20} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Ambient Northern Lights Aurora & gently drifting snowflakes when Winter UI theme is active,
 * plus a brief one-shot crystal/sunbeam shimmer wave whenever the player changes UI themes.
 */
export function WinterAtmosphereOverlay({ lowGraphics = false }: { lowGraphics?: boolean }) {
  const [theme] = useUiTheme();
  const { lessonMotion } = useGamePrefs();
  const changeCount = useUiThemeChangeCount();
  const [shimmerKey, setShimmerKey] = useState(0);

  useEffect(() => {
    if (changeCount === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShimmerKey(changeCount);
    const id = window.setTimeout(() => setShimmerKey(0), 680);
    return () => window.clearTimeout(id);
  }, [changeCount]);

  return (
    <>
      {theme === 'winter' && (
        <div aria-hidden="true" className={`win-atmo-root ${lessonMotion ? 'lesson-motion' : ''}`}>
          <div className="win-frost-vignette" />
          {!lowGraphics && (
            <>
              <div className="win-aurora-ribbon" />
              {SNOWFLAKES.map((f, i) => (
                <span
                  key={i}
                  className="win-flake"
                  style={{
                    left: f.left,
                    width: f.size,
                    height: f.size,
                    ...cssVars({
                      '--win-dur': f.dur,
                      '--win-delay': f.delay,
                      '--win-sway': f.sway,
                      '--win-op': f.op,
                      '--win-static-y': `${(i * 19 + 6) % 72}vh`,
                    }),
                  }}
                />
              ))}
            </>
          )}
        </div>
      )}

      {shimmerKey > 0 && (
        <div
          key={shimmerKey}
          aria-hidden="true"
          className={`pft-essential win-theme-shimmer ${
            theme === 'winter' ? 'win-theme-shimmer-winter' : 'win-theme-shimmer-classic'
          }`}
        />
      )}
    </>
  );
}
