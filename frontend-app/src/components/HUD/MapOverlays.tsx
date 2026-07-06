import React from 'react';
import type { ViewMode } from '../../types';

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
  canDrillIn: boolean;
  isInteractiveHover: boolean;
  /** Map of country ISO codes to their display names */
  interactiveCountries: Record<string, { name: string; coordinates: [number, number] }>;
  onDrillIn: () => void;
}

/**
 * MapOverlays
 *
 * Renders all contextual bottom-of-screen HUD overlays:
 *  - Hover tooltip (country name + "click to zoom in" hint for interactive countries)
 *  - "Zoom in further" hint while flying to a country
 *  - "Drill into Earth" button (shown once zoomed in enough on a selected country)
 *  - Bottom idle hint ("Hover a country · Click to zoom in")
 *  - In-flight "Flying to …" status pill
 */
const MapOverlays = React.memo(function MapOverlays({
  viewMode,
  hoveredCountry,
  selectedCountry,
  isTransitioning,
  canDrillIn,
  isInteractiveHover,
  interactiveCountries,
  onDrillIn,
}: MapOverlaysProps) {
  if (viewMode !== 'GLOBE') return null;

  return (
    <>
      {/* ── Hover tooltip ── */}
      {hoveredCountry && !isTransitioning && !canDrillIn && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div
            className={[
              'flex items-center gap-2.5 backdrop-blur-md rounded-xl px-4 py-2.5 shadow-xl border transition-all duration-150',
              isInteractiveHover
                ? 'bg-gray-900/90 border-emerald-500/40 shadow-emerald-500/10'
                : 'bg-gray-900/80 border-white/10',
            ].join(' ')}
          >
            <span
              className={[
                'w-2 h-2 rounded-full flex-shrink-0',
                isInteractiveHover ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400/60',
              ].join(' ')}
            />
            <span
              className={[
                'text-sm font-semibold',
                isInteractiveHover ? 'text-emerald-300' : 'text-gray-300',
              ].join(' ')}
            >
              {hoveredCountry.name}
            </span>
            {isInteractiveHover && (
              <span className="text-xs text-emerald-500 font-medium border-l border-emerald-700/40 pl-2.5">
                Click to zoom in ↓
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── "Zoom in further" hint ── */}
      {selectedCountry && !canDrillIn && !isTransitioning && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-gray-900/70 backdrop-blur-md border border-white/10 rounded-full px-5 py-2.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-gray-300 text-xs font-medium">
              Zoom in further to unlock the cross-section
            </span>
          </div>
        </div>
      )}

      {/* ── Drill-into-Earth button ── */}
      {canDrillIn && (
        <div
          className="absolute bottom-6 left-[40%] -translate-x-1/2 z-10 animate-drill-btn-in"
        >
          <button
            id="btn-drill-into-earth"
            onClick={onDrillIn}
            className="
              flex items-center gap-3
              bg-emerald-600 hover:bg-emerald-500
              border border-emerald-400/50 hover:border-emerald-300
              text-white
              px-7 py-3.5 rounded-2xl
              font-bold text-sm tracking-wide
              shadow-xl shadow-emerald-900/50
              hover:shadow-emerald-500/40
              transition-all duration-200
              hover:scale-105 active:scale-95
              group
            "
          >
            <span className="text-xl transition-transform duration-300 group-hover:translate-y-0.5">🪨</span>
            Drill into Earth
            <span className="transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
          </button>
        </div>
      )}

      {/* ── Bottom idle hint ── */}
      {!isTransitioning && !hoveredCountry && !selectedCountry && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-md border border-white/10 rounded-full px-5 py-2.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-gray-300 text-xs font-medium">
              Hover a country · Click to zoom in
            </span>
          </div>
        </div>
      )}

      {/* ── In-flight status ── */}
      {isTransitioning && selectedCountry && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-amber-900/80 backdrop-blur-md border border-amber-500/30 rounded-full px-5 py-2.5 shadow-lg animate-pulse">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-amber-200 text-xs font-medium">
              Flying to {interactiveCountries[selectedCountry]?.name ?? 'country'}…
            </span>
          </div>
        </div>
      )}
    </>
  );
});

export default MapOverlays;
