import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewMode } from '../../types';
import SkinFrame from './skin/SkinFrame';
import { GameWell } from './skin/GamePanel';
import { buttonPiece, ON_COLOR } from './skin/uiSkin';

interface HoveredCountry {
  featureId: number | string | undefined;
  iso: string;
  name: string;
}

interface MapOverlaysProps {
  viewMode: ViewMode;
  hoveredCountry: HoveredCountry | null;
  selectedCountry: string | null;
  isTransitioning: boolean;
  isInteractiveHover: boolean;
  /** Map of country ISO codes to their display names */
  interactiveCountries: Record<string, { name: string; coordinates: [number, number] }>;
  /** A weather layer is on: map taps show the weather there instead of zooming into countries. */
  weatherMode?: boolean;
  /** Hide the bottom idle hint (e.g. while a card that would overlap it is open). */
  hideIdleHint?: boolean;
}

/** Full-width, click-through row that centres a pill and keeps it inside a 360px screen. */
const ROW = 'pointer-events-none absolute inset-x-3 z-10 flex justify-center';
const DROP = 'drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]';

/**
 * MapOverlays
 *
 * Renders all contextual bottom-of-screen HUD overlays (all click-through):
 *  - Hover tooltip (country name + "click to zoom in" hint for interactive countries)
 *  - Bottom idle hint ("Hover a country · Click to zoom in", or the tap-for-weather hint)
 *  - In-flight "Flying to …" status pill
 */
const MapOverlays = React.memo(function MapOverlays({
  viewMode,
  hoveredCountry,
  selectedCountry,
  isTransitioning,
  isInteractiveHover,
  interactiveCountries,
  weatherMode = false,
  hideIdleHint = false,
}: MapOverlaysProps) {
  const { t } = useTranslation('province');
  const { t: tWeather } = useTranslation('weather');

  if (viewMode !== 'GLOBE') return null;

  return (
    <>
      {/* ── Hover tooltip ── */}
      {hoveredCountry && !isTransitioning && (
        <div className={`${ROW} bottom-16`}>
          <GameWell className={`flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 py-1 ${DROP}`}>
            <span
              className={[
                'h-2.5 w-2.5 shrink-0 rounded-full border border-[#2b2f45]/40',
                isInteractiveHover ? 'bg-[#1f9d55] motion-safe:animate-pulse' : 'bg-[#1c9fd7]',
              ].join(' ')}
              aria-hidden="true"
            />
            <span className="min-w-0 text-sm font-extrabold text-[#2b2f45]">{hoveredCountry.name}</span>
            {isInteractiveHover && !weatherMode && (
              <SkinFrame
                skin={buttonPiece('green', 'rectangle', 'flat', 0.25)}
                className="px-2 py-0.5 text-xs font-bold"
                style={{ color: ON_COLOR.green }}
              >
                {t('map.clickToZoom')} ↓
              </SkinFrame>
            )}
          </GameWell>
        </div>
      )}

      {/* ── Bottom idle hint ── */}
      {!isTransitioning && !hoveredCountry && !selectedCountry && !hideIdleHint && (
        // Hover hint is meaningless on touch and collides with the bottom controls on phones.
        <div className={`${ROW} bottom-6 max-sm:hidden`}>
          <SkinFrame
            skin={buttonPiece('grey', 'rectangle', 'depth_flat')}
            className={`flex max-w-full items-center gap-2 px-3 py-1 ${DROP}`}
            style={{ color: ON_COLOR.grey }}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#2b2f45]/40 bg-[#1f9d55] motion-safe:animate-pulse" aria-hidden="true" />
            <span className="text-center text-xs font-bold">{weatherMode ? tWeather('hint') : t('map.idleHint')}</span>
          </SkinFrame>
        </div>
      )}

      {/* ── In-flight status ── */}
      {isTransitioning && selectedCountry && (
        <div className={`${ROW} bottom-6`} role="status" aria-live="polite">
          <SkinFrame
            skin={buttonPiece('yellow', 'rectangle', 'depth_flat')}
            className={`flex max-w-full items-center gap-2 px-3 py-1 motion-safe:animate-pulse ${DROP}`}
            style={{ color: ON_COLOR.yellow }}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#4a2c00]/50 bg-white" aria-hidden="true" />
            <span className="text-center text-xs font-bold">
              {t('map.flyingTo', {
                name: interactiveCountries[selectedCountry]?.name ?? t('map.countryFallback'),
              })}
            </span>
          </SkinFrame>
        </div>
      )}
    </>
  );
});

export default MapOverlays;
