import React from 'react';
import { useTranslation } from 'react-i18next';
import type {
  GraphicsTier,
  WeatherLayer,
  WeatherStatus,
} from '../../hooks/useWeather';
import { playUiSound } from '../../utils/uiSound';
import GameButton from './skin/GameButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import { WEATHER_LAYERS } from './weatherLayers';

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
 *  - The weather layer selector buttons (None / Clouds / Rain / Temperature / Wind)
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
  const { t, i18n } = useTranslation('province');
  const num = (n: number) => new Intl.NumberFormat(i18n.language).format(n);
  const showLegend = weatherLayer === 'temp' || weatherLayer === 'precipitation';

  return (
    <GamePanel
      title={
        <>
          <span aria-hidden="true">🌍 </span>
          {t('weather.heading')}
        </>
      }
      headerColor="blue"
      className="w-full"
      bodyClassName="flex flex-col gap-1.5"
    >

      {/* ── Layer buttons ── */}
      <div role="group" aria-label={t('weather.heading')} className="flex flex-col gap-1.5">
        {WEATHER_LAYERS.map(({ id, emoji, color }) => {
          // On Low tier, the clouds button is disabled.
          const isDisabled = graphicsTier === 'low' && id === 'clouds';
          const isActive = weatherLayer === id;
          return (
            <GameButton
              key={id}
              id={`btn-weather-${id}`}
              size="md"
              color={isActive ? color : 'grey'}
              disabled={isDisabled}
              aria-pressed={isActive}
              onClick={() => !isDisabled && setWeatherLayer(id)}
              title={isDisabled ? t('weather.cloudsDisabled') : undefined}
              className={`w-full !justify-start text-left ${isDisabled ? 'line-through' : ''}`}
            >
              <span aria-hidden="true">{emoji}</span>
              <span className="min-w-0 truncate">{t(`weather.layers.${id}`)}</span>
              {graphicsTier !== 'high' && id !== 'none' && !isDisabled && (
                <span className="ml-auto text-[10px] font-semibold normal-case">{t('weather.static')}</span>
              )}
            </GameButton>
          );
        })}
      </div>

      {/* ── Particle overlay toggle + dynamic legend strip ── */}
      {showLegend && (
        <>
          <GameButton
            size="md"
            sound={false}
            color={showWindOverlay ? 'green' : 'grey'}
            aria-pressed={showWindOverlay}
            onClick={() => {
              playUiSound('switch');
              setShowWindOverlay(!showWindOverlay);
            }}
            className="mt-1 w-full !justify-between"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true">💨</span>
              <span className="truncate">{t('weather.particleOverlay')}</span>
            </span>
            <span className="text-[11px]">{showWindOverlay ? t('weather.on') : t('weather.off')}</span>
          </GameButton>

          <GameWell className="flex max-w-full flex-col gap-1 overflow-hidden px-1.5 py-1">
            {/* overflow-hidden prevents the imperatively-injected canvas (which may
                carry a hard pixel `width` attribute) from blowing out the container. */}
            <div
              ref={legendCanvasRef}
              role="img"
              aria-label={t('weather.legendAria')}
              className="h-2.5 w-full overflow-hidden rounded border border-[#2b2f45]/40"
            />
            <div className="flex justify-between px-0.5 text-[11px] font-semibold text-[#2b2f45]">
              <span>
                {weatherLayer === 'temp'
                  ? t('weather.legend.tempMin', { value: num(-10) })
                  : t('weather.legend.rainMin', { value: num(0) })}
              </span>
              <span>
                {weatherLayer === 'temp'
                  ? t('weather.legend.tempMax', { value: num(50) })
                  : t('weather.legend.rainMax', { value: num(50) })}
              </span>
            </div>
          </GameWell>
        </>
      )}

      {/* ── Status badge ── */}
      <div role="status" aria-live="polite">
        {weatherStatus === 'loading' && (
          <StatusRow dot="bg-[#f5b400] motion-safe:animate-pulse" text="text-[#6b4200]">
            {t('weather.status.loading')}
          </StatusRow>
        )}
        {weatherStatus === 'ok' && (
          <StatusRow dot="bg-[#1f9d55]" text="text-[#0b5d2a]">
            {graphicsTier === 'high' ? t('weather.status.animating') : t('weather.status.loaded')} ✓
          </StatusRow>
        )}
        {weatherStatus === 'error' && (
          <StatusRow dot="bg-[#d42a20]" text="text-[#a3150d]">
            {t('weather.status.error')}
          </StatusRow>
        )}
      </div>
    </GamePanel>
  );
});

function StatusRow({ dot, text, children }: { dot: string; text: string; children: React.ReactNode }) {
  return (
    <GameWell className="flex items-center gap-1.5 px-1.5 py-0.5">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full border border-[#2b2f45]/40 ${dot}`} aria-hidden="true" />
      <span className={`text-xs font-bold ${text}`}>{children}</span>
    </GameWell>
  );
}

export default WeatherPanel;
