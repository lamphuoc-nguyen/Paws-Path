import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewMode } from '../../types';
import { useGamePrefs } from '../../utils/gamePrefs';
import {
  AirshipFlightBadge,
  BeaconMedallion,
  CompassRoseIcon,
  DiveChevronIcon,
  ParchmentTagBackdrop,
} from './navigator/NavigatorOverlayArt';
import './navigator/navigatorOverlay.css';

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
  /** Midnight-velvet palette when weather locks the dark map style. */
  night?: boolean;
  /** Ambient motion loops (paused on Low graphics tier). */
  ambient?: boolean;
}

/** Full-width, click-through row that centres a pill and keeps it inside a 360px screen. */
const ROW = 'pointer-events-none absolute inset-x-3 z-10 flex justify-center';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * MapOverlays
 *
 * Handcrafted Navigator's Parchment & Brass Compass HUD overlays (all click-through):
 *  - Hover tooltip: notched vintage Destination Boarding Tag + emerald zoom stamp
 *  - Bottom idle hint: mahogany & brushed-brass compass scroll bar
 *  - In-flight status: gilded Airship Flight Ribbon with animated explorer plane trail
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
  night = false,
  ambient = true,
}: MapOverlaysProps) {
  const { t } = useTranslation('province');
  const { t: tWeather } = useTranslation('weather');
  const { lessonMotion } = useGamePrefs();

  if (viewMode !== 'GLOBE') return null;

  const motion = lessonMotion || !reducedMotion();
  const rootClasses = [
    'nav-root',
    motion ? 'nav-motion' : '',
    night ? 'nav-night' : '',
    ambient ? '' : 'nav-calm',
  ].join(' ');

  return (
    <div className={rootClasses}>
      {/* ── Country Hover Destination Boarding Tag ── */}
      {hoveredCountry && !isTransitioning && (
        <div className={`${ROW} bottom-16`}>
          <div className="nav-hover-tag">
            <ParchmentTagBackdrop />
            <span className="relative z-[1] inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <BeaconMedallion interactive={isInteractiveHover} />
              <span className="min-w-0 font-display text-sm font-extrabold leading-normal tracking-wide">
                {hoveredCountry.name}
              </span>
              {hoveredCountry.iso && hoveredCountry.iso.length <= 3 && (
                <span className="nav-iso-stamp" aria-hidden="true">
                  {hoveredCountry.iso.toUpperCase()}
                </span>
              )}
              {isInteractiveHover && !weatherMode && (
                <span className="nav-zoom-stamp">
                  <span>{t('map.clickToZoom')}</span>
                  <DiveChevronIcon />
                </span>
              )}
            </span>
          </div>
        </div>
      )}

      {/* ── Bottom Idle Navigator Compass Scroll Bar ── */}
      {!isTransitioning && !hoveredCountry && !selectedCountry && !hideIdleHint && (
        // Hover hint is meaningless on touch and collides with the bottom controls on phones.
        <div className={`${ROW} bottom-6 max-sm:hidden`}>
          <div className="nav-idle-bar">
            <CompassRoseIcon size={24} />
            <span className="text-center text-xs font-bold leading-normal tracking-wide">
              {weatherMode ? tWeather('hint') : t('map.idleHint')}
            </span>
            <span className="nav-rivet" aria-hidden="true" />
          </div>
        </div>
      )}

      {/* ── Golden Airship In-Flight Status Ribbon ── */}
      {isTransitioning && selectedCountry && (
        <div className={`${ROW} bottom-6`} role="status" aria-live="polite">
          <div className="nav-flight-ribbon">
            <AirshipFlightBadge />
            <span className="text-center text-xs font-extrabold leading-normal tracking-wide">
              {t('map.flyingTo', {
                name: interactiveCountries[selectedCountry]?.name ?? t('map.countryFallback'),
              })}
            </span>
            <span className="nav-rivet" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
});

export default MapOverlays;
