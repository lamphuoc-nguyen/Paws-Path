import React from 'react';
import type {
  GraphicsTier,
  WeatherLayer,
  WeatherStatus,
} from '../../hooks/useWeather';

// Re-export WEATHER_LAYERS definition so it lives beside this panel
export const WEATHER_LAYERS: Array<{
  id: WeatherLayer;
  label: string;
  emoji: string;
  activeClass: string;
}> = [
  { id: 'none',          label: 'Clear',       emoji: '✕',  activeClass: 'bg-gray-600 text-white shadow-md shadow-gray-500/20' },
  { id: 'clouds',        label: 'Clouds',      emoji: '☁️', activeClass: 'bg-slate-500 text-white shadow-md shadow-slate-400/30' },
  { id: 'precipitation', label: 'Rain',        emoji: '🌧️', activeClass: 'bg-blue-600 text-white shadow-md shadow-blue-500/30' },
  { id: 'temp',          label: 'Temperature', emoji: '🌡️', activeClass: 'bg-orange-500 text-white shadow-md shadow-orange-400/30' },
  { id: 'wind',          label: 'Wind',        emoji: '💨', activeClass: 'bg-teal-500 text-white shadow-md shadow-teal-400/30' },
];

interface WeatherPanelProps {
  weatherLayer: WeatherLayer;
  setWeatherLayer: (layer: WeatherLayer) => void;
  graphicsTier: GraphicsTier;
  weatherStatus: WeatherStatus;
  legendCanvasRef: React.RefObject<HTMLDivElement | null>;
  showWindOverlay: boolean;
  setShowWindOverlay: (val: boolean) => void;
}

/**
 * WeatherPanel
 *
 * HUD panel that hosts:
 *  - The weather layer selector buttons (None / Clouds / Rain / Temperature)
 *  - The dynamic ColorRamp legend strip (rendered imperatively by useWeather
 *    into `legendCanvasRef`)
 *  - The weather status badge (idle / loading / ok / error)
 */
const WeatherPanel = React.memo(function WeatherPanel({
  weatherLayer,
  setWeatherLayer,
  graphicsTier,
  weatherStatus,
  legendCanvasRef,
  showWindOverlay,
  setShowWindOverlay,
}: WeatherPanelProps) {
  return (
    <>
      {/* ── Section heading ── */}
      <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest px-1.5 pb-0.5 border-b border-white/10 mt-0.5">
        🌍 Weather
      </p>

      {/* ── Layer buttons ── */}
      {WEATHER_LAYERS.map(({ id, label, emoji, activeClass }) => {
        // On Low tier, the clouds button is disabled.
        const isDisabled = graphicsTier === 'low' && id === 'clouds';
        return (
          <button
            key={id}
            id={`btn-weather-${id}`}
            onClick={() => !isDisabled && setWeatherLayer(id)}
            disabled={isDisabled}
            title={isDisabled ? 'Clouds disabled on Low graphics tier' : undefined}
            className={[
              'flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200',
              isDisabled
                ? 'opacity-30 cursor-not-allowed text-gray-600'
                : weatherLayer === id
                  ? activeClass
                  : 'text-gray-400 hover:text-white hover:bg-white/5',
            ].join(' ')}
          >
            <span>{emoji}</span>
            {label}
            {graphicsTier !== 'high' && id !== 'none' && !isDisabled && (
              <span className="ml-auto text-[9px] text-gray-500 font-normal">static</span>
            )}
          </button>
        );
      })}

      {/* ── Dynamic legend strip ── */}
      {(weatherLayer === 'temp' || weatherLayer === 'precipitation') && (
        <>
          <div className="w-full h-px bg-white/10 my-1.5" />
          <button
            onClick={() => setShowWindOverlay(!showWindOverlay)}
            className={[
              'flex items-center justify-between w-full px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200',
              showWindOverlay
                ? 'bg-white/20 text-white shadow-inner border border-white/10'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent',
            ].join(' ')}
          >
            <div className="flex items-center gap-2">
              <span>💨</span> Particle Overlay
            </div>
            <span className={`text-[10px] uppercase tracking-wider font-bold ${showWindOverlay ? 'text-white' : 'text-gray-500'}`}>
              {showWindOverlay ? 'ON' : 'OFF'}
            </span>
          </button>
        </>
      )}
      {(weatherLayer === 'temp' || weatherLayer === 'precipitation') && (
        <div className="flex flex-col gap-1 px-1.5 mt-1 border-t border-white/5 pt-1.5 overflow-hidden max-w-full">
          {/* overflow-hidden prevents the imperatively-injected canvas (which may
              carry a hard pixel `width` attribute) from blowing out the container. */}
          <div ref={legendCanvasRef} className="w-full h-2.5 rounded shadow-inner overflow-hidden" />
          <div className="flex justify-between text-[9px] text-gray-400 font-medium font-mono px-0.5 opacity-80">
            <span>{weatherLayer === 'temp' ? '-10°C' : '0'}</span>
            <span>{weatherLayer === 'temp' ? '50°C' : '50+ mm/h'}</span>
          </div>
        </div>
      )}

      {/* ── Status badge ── */}
      {weatherStatus === 'loading' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />
          <span className="text-yellow-400 text-[10px] font-medium">Loading layer…</span>
        </div>
      )}
      {weatherStatus === 'ok' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
          <span className="text-emerald-400 text-[10px] font-medium">
            {graphicsTier === 'high' ? 'Animating ✓' : 'Loaded ✓'}
          </span>
        </div>
      )}
      {weatherStatus === 'error' && (
        <div className="flex items-center gap-1.5 px-1.5 pt-1 border-t border-red-500/30">
          <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
          <span className="text-red-400 text-[10px] font-bold">Layer error — check console</span>
        </div>
      )}
    </>
  );
});

export default WeatherPanel;
