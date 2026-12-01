import React, { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { REGION_COLOR, REGION_KEYS } from '../../config/crossSectionThemes';
import type { RegionKey } from '../../config/crossSectionThemes';
import type { GraphicsTier } from '../../hooks/useWeather';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import {
  CaseBackdrop,
  CompassJewel,
  TileAtmosphereOverlay,
  TilePopCharm,
  WaxCheckSeal,
} from './diorama/DioramaArt';
import { DIORAMA_ART } from './diorama/dioramaAssets';
import type { SelectableMapVariant } from './diorama/dioramaAssets';
import GameIcon from './skin/GameIcon';
import './diorama/dioramaSwitcher.css';

// ─── Map Variant Types ────────────────────────────────────────────────────────
/** 'cartoon' and 'pixel' are kid-friendly styles built from a MapTiler base (config/kidStyles.ts). */
export type MapVariant = 'satellite' | 'streets' | 'cartoon' | 'pixel' | 'dark';

interface StyleSwitcherProps {
  mapVariant: MapVariant;
  onVariantChange: (variant: MapVariant) => void;
  /** The Regions view toggle, for a country that has regions (Vietnam); absent: no toggle. */
  /** `present`: the regions the open country has (the legend lists only those). */
  regions?: { on: boolean; onToggle: () => void; present?: readonly RegionKey[] };
  /** Pauses ambient loops on the Low graphics tier (ui-rules.md 9.5). */
  graphicsTier?: GraphicsTier;
}

const OPTIONS: readonly SelectableMapVariant[] = ['satellite', 'streets', 'cartoon', 'pixel'];

/** Geological 2-layer cross-section edges & warm accent colours per map style. */
const TILE_THEME: Record<MapVariant, { border: string; edgeTop: string; edgeBot: string; glow: string; splash: string }> = {
  satellite: {
    border: '#52c46c',
    edgeTop: '#2a6938',
    edgeBot: '#13311c',
    glow: 'rgba(56, 178, 92, 0.48)',
    splash: '#4ade80',
  },
  streets: {
    border: '#e5a93c',
    edgeTop: '#b98d4a',
    edgeBot: '#47331a',
    glow: 'rgba(234, 168, 52, 0.5)',
    splash: '#f59e0b',
  },
  cartoon: {
    border: '#38bdf8',
    edgeTop: '#0284c7',
    edgeBot: '#9a4a0c',
    glow: 'rgba(56, 189, 248, 0.52)',
    splash: '#38bdf8',
  },
  pixel: {
    border: '#b77af5',
    edgeTop: '#4ea82c',
    edgeBot: '#6b3e1b',
    glow: 'rgba(183, 122, 245, 0.52)',
    splash: '#c084fc',
  },
  dark: {
    border: '#60a5fa',
    edgeTop: '#283d6a',
    edgeBot: '#0f1830',
    glow: 'rgba(96, 165, 250, 0.45)',
    splash: '#60a5fa',
  },
};

/** 6 radial splash droplets fired when stamping a newly selected tile (echoing PlayerHud). */
const SPLASH_VECTORS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-34px', dy: '-24px' },
  { dx: '34px', dy: '-22px' },
  { dx: '-40px', dy: '4px' },
  { dx: '40px', dy: '6px' },
  { dx: '-24px', dy: '26px' },
  { dx: '26px', dy: '24px' },
];

const cssVars = (vars: Record<string, string>) => vars as CSSProperties;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * StyleSwitcher
 *
 * Bottom-left map style picker styled as a Cartographer's Mahogany & Brass 3D Diorama Display Case
 * to pair with PlayerHud's boarding-pass storybook aesthetic. Closed, it floats as a 3-layer
 * isometric terrain stack resting on a brass plinth with a luggage-tag nameplate; open, it reveals
 * custom illustrated miniature worlds on chunky 2-layer geological tiles with live SVG atmosphere,
 * pointer-tracking 3D tilt, 2.5D pop-out charms, and a stamped crimson wax check seal.
 */
const StyleSwitcher = React.memo(function StyleSwitcher({
  mapVariant,
  onVariantChange,
  regions,
  graphicsTier = 'high',
}: StyleSwitcherProps) {
  const { t } = useTranslation(['mapui', 'geology', 'common']);
  const labelId = useId();
  const lockedId = useId();
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [thud, setThud] = useState<{ variant: SelectableMapVariant; id: number } | null>(null);

  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();
  const ambient = graphicsTier !== 'low';
  const locked = mapVariant === 'dark';
  const currentLabel = t(locked ? 'mapStyle.weather' : `mapStyle.${mapVariant}`);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Closing unmounts the focused tile, so hand focus back to the collapsed stack.
  useEffect(() => {
    if (!open && refocus.current) {
      refocus.current = false;
      toggleRef.current?.focus();
    }
  }, [open]);

  const close = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    refocus.current = true;
    setThud(null);
    setOpen(false);
  };

  const handleTilePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (locked || !ambient || !motion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = ((px - 0.5) * 16).toFixed(1);
    const rx = ((0.5 - py) * 14).toFixed(1);
    e.currentTarget.style.setProperty('--rx', `${rx}deg`);
    e.currentTarget.style.setProperty('--ry', `${ry}deg`);
    e.currentTarget.style.setProperty('--gx', `${Math.round(px * 100)}%`);
    e.currentTarget.style.setProperty('--gy', `${Math.round(py * 100)}%`);
  };

  const handleTilePointerLeave = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--gx');
    e.currentTarget.style.removeProperty('--gy');
  };

  const handleSelect = (variant: SelectableMapVariant, active: boolean) => {
    if (locked) return;
    if (active) {
      playSfx('bookClose', 0.4);
      close();
      return;
    }
    playSfx('stamp', 0.45);
    onVariantChange(variant);
    if (!motion || !ambient) {
      close();
      return;
    }
    setThud({ variant, id: Date.now() });
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      close();
    }, 340);
  };

  const topArtworkKey: SelectableMapVariant = locked ? 'satellite' : mapVariant;
  const peekVariants = OPTIONS.filter((v) => v !== topArtworkKey).slice(0, 2);
  const topTheme = TILE_THEME[mapVariant];
  const midTheme = TILE_THEME[peekVariants[0]];
  const botTheme = TILE_THEME[peekVariants[1]];

  const legend = regions?.on && (
    <div className="dm-legend">
      <ul aria-label={t('regions.legend')} className="flex max-w-[178px] flex-col gap-1">
        {(regions.present ?? REGION_KEYS).map((key) => (
          <li key={key} className="flex items-center gap-2 text-xs font-extrabold leading-normal">
            <span
              aria-hidden="true"
              className="block h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/30"
              style={{ background: REGION_COLOR[key] }}
            />
            <span>{t(`geology:regions.${key}.name`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div
      className={[
        'dm-root absolute bottom-6 left-3 z-10 flex items-end gap-3 sm:bottom-8 sm:left-6',
        motion ? 'dm-motion lesson-motion' : '',
        locked ? 'dm-night' : '',
        ambient ? '' : 'dm-calm',
      ].join(' ')}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          playSfx('bookClose', 0.4);
          close();
        }
      }}
    >
      {!open ? (
        <>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={false}
            aria-controls={panelId}
            aria-label={`${t('mapStyle.group')}: ${currentLabel}`}
            data-track="map.style.open"
            onClick={() => {
              playSfx('mapOpen', 0.45);
              setOpen(true);
            }}
            className="dm-stack-btn group"
          >
            {/* Brass & mahogany plinth */}
            <span aria-hidden="true" className="dm-stack-plinth" />

            {/* Bottom geological slab */}
            <span
              aria-hidden="true"
              className="dm-iso-slab dm-layer-bot block border border-amber-200/50"
              style={{
                background: botTheme.border,
                boxShadow: `0 4px 0 ${botTheme.edgeTop}, 0 8px 0 ${botTheme.edgeBot}, 0 12px 16px rgba(0, 0, 0, 0.42)`,
              }}
            />
            {/* Middle geological slab */}
            <span
              aria-hidden="true"
              className="dm-iso-slab dm-layer-mid block border border-amber-200/65"
              style={{
                background: midTheme.border,
                boxShadow: `0 4px 0 ${midTheme.edgeTop}, 0 8px 0 ${midTheme.edgeBot}, 0 10px 14px rgba(0, 0, 0, 0.36)`,
              }}
            />
            {/* Top active custom diorama slab */}
            <span
              aria-hidden="true"
              className="dm-iso-slab dm-layer-top block border-2 border-amber-200 bg-slate-900"
              style={{
                boxShadow: `0 4px 0 ${topTheme.edgeTop}, 0 8px 0 ${topTheme.edgeBot}, 0 14px 20px rgba(0, 0, 0, 0.48)`,
              }}
            >
              <img
                src={DIORAMA_ART[topArtworkKey]}
                alt=""
                decoding="async"
                className={`block h-full w-full object-cover ${topArtworkKey === 'pixel' ? 'dm-art-pixel' : ''}`}
              />
              {locked && (
                <span className="dm-storm-glass absolute inset-0 flex items-center justify-center">
                  <GameIcon name="lock" size={22} />
                </span>
              )}
            </span>

            {/* Spinning miniature brass compass jewel */}
            <span aria-hidden="true" className="absolute right-1 top-1 transition-transform group-hover:scale-110">
              <CompassJewel />
            </span>

            {/* Brass luggage-tag nameplate pill */}
            <span className="dm-stack-tag">{currentLabel}</span>
          </button>
          {legend}
        </>
      ) : (
        <div
          id={panelId}
          role="group"
          aria-labelledby={labelId}
          aria-describedby={locked ? lockedId : undefined}
          className="dm-case max-w-[calc(100vw-24px)]"
        >
          <CaseBackdrop />

          {/* Header: stamped brass nameplate + wax-red close stud */}
          <div className="relative z-[1] mb-3.5 flex items-center justify-between gap-3">
            <p id={labelId} className="dm-nameplate font-display text-xs font-extrabold uppercase tracking-wider leading-normal">
              <CompassJewel className="h-5 w-5 shrink-0" />
              <span>{t('mapStyle.group')}</span>
            </p>
            <button
              type="button"
              aria-label={t('common:close')}
              title={t('common:close')}
              autoFocus={locked}
              onClick={() => {
                playSfx('bookClose', 0.4);
                close();
              }}
              className="dm-close-btn"
            >
              <span className="dm-close-stud">
                <GameIcon name="close" size={14} />
              </span>
            </button>
          </div>

          {/* 2x2 grid on phones (360px), 4-across diorama row on sm+ */}
          <div className="relative z-[1] grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
            {OPTIONS.map((variant, i) => {
              const active = !locked && mapVariant === variant;
              const theme = TILE_THEME[variant];
              const isThudding = thud?.variant === variant;
              return (
                <div
                  key={variant}
                  className="dm-tile-slot min-w-[88px] sm:w-[96px]"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    disabled={locked}
                    autoFocus={active}
                    data-track={`map.style.${variant}`}
                    onPointerMove={handleTilePointerMove}
                    onPointerLeave={handleTilePointerLeave}
                    onClick={() => handleSelect(variant, active)}
                    className={`dm-tile-btn ${isThudding ? 'dm-tile-thud' : ''}`}
                    style={cssVars({
                      '--tile-border': theme.border,
                      '--tile-edge-top': theme.edgeTop,
                      '--tile-edge-bot': theme.edgeBot,
                      '--tile-glow': theme.glow,
                    })}
                  >
                    {/* Crimson wax check seal on chosen tile */}
                    {active && <WaxCheckSeal fresh={isThudding} />}

                    {/* 2.5D miniature explorer charm peeking above top-right rim */}
                    {!locked && <TilePopCharm variant={variant} />}

                    {/* Radial ink/gold splash droplets when stamping */}
                    {isThudding &&
                      SPLASH_VECTORS.map((vec, j) => (
                        <span
                          key={`${thud.id}-${j}`}
                          aria-hidden="true"
                          className="dm-splash"
                          style={cssVars({
                            '--dx': vec.dx,
                            '--dy': vec.dy,
                            background: j % 2 === 0 ? '#fde047' : theme.splash,
                          })}
                        />
                      ))}

                    <div className="dm-tile-body">
                      <span className="dm-art-wrap">
                        <img
                          src={DIORAMA_ART[variant]}
                          alt=""
                          decoding="async"
                          className={`dm-art-img ${variant === 'pixel' ? 'dm-art-pixel' : ''}`}
                        />
                        {!locked && <TileAtmosphereOverlay variant={variant} />}
                        <span aria-hidden="true" className="dm-sheen" />
                        {active && <span aria-hidden="true" className="dm-foil" />}
                        {locked && (
                          <span className="dm-storm-glass absolute inset-0 flex items-center justify-center">
                            <GameIcon name="lock" size={22} />
                          </span>
                        )}
                      </span>
                      <span className="dm-card-label">{t(`mapStyle.${variant}`)}</span>
                    </div>
                  </button>
                  <span aria-hidden="true" className="dm-socket" />
                </div>
              );
            })}
          </div>

          {/* Vietnam Natural Regions cartographer swatch toggle + parchment legend */}
          {regions && (
            <div className="relative z-[1] mt-3 flex flex-col gap-2.5 border-t border-dashed border-[var(--dm-rule)]/70 pt-3">
              <button
                type="button"
                aria-pressed={regions.on}
                data-track="map.regions"
                onClick={() => {
                  playUiSound('click');
                  regions.onToggle();
                }}
                className={`dm-regions-btn ${regions.on ? 'dm-regions-on' : ''}`}
              >
                <span aria-hidden="true" className="dm-regions-rivet" />
                <span aria-hidden="true" className="dm-swatch-tray">
                  {REGION_KEYS.map((key) => (
                    <span
                      key={key}
                      className="dm-swatch-chip"
                      style={{ background: REGION_COLOR[key] }}
                    />
                  ))}
                </span>
                <span className="font-display text-xs font-extrabold tracking-wide leading-normal">
                  {t('regions.toggle')}
                </span>
                <span aria-hidden="true" className="dm-regions-switch">
                  <span className="dm-regions-thumb" />
                </span>
              </button>
              {legend}
            </div>
          )}

          {/* Weather-lock storm note */}
          {locked && (
            <p
              id={lockedId}
              className="relative z-[1] mt-3 flex max-w-[390px] items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-400/15 px-3 py-2 text-xs font-bold leading-normal text-amber-100"
            >
              <GameIcon name="storm" size={18} className="shrink-0" />
              <span>{t('mapStyle.locked')}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default StyleSwitcher;
