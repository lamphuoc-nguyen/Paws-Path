import { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GamePanel from './skin/GamePanel';
import GameButton from './skin/GameButton';
import GameIcon from './skin/GameIcon';
import GameIconButton from './skin/GameIconButton';
import { bandRanges, kmh, type ScaleLayer } from '../../config/weatherScales';
import type { WeatherLayer } from '../../hooks/useWeather';
import type { WeatherTimeline } from '../../hooks/useWeatherTimeline';

type Props = {
  layer: WeatherLayer;
  timeline: WeatherTimeline;
  /** Opens the lesson that explains this layer. */
  lesson?: { title: string; open: () => void };
};

const SCALED: ScaleLayer[] = ['temp', 'precipitation', 'wind', 'pressure'];
const HOUR = 3600;

/**
 * The weather layer's key, on the map: what the colours mean (in words, not colour alone), what the
 * layer shows, the time it shows with a slider to look ahead, and the lesson that explains it.
 */
export default function WeatherPanel({ layer, timeline, lesson }: Props) {
  const { t, i18n } = useTranslation('weather');
  const lang = i18n.language;
  // Phones and short windows start with just a small pill, so the globe stays visible.
  const [open, setOpen] = useState(() => typeof window === 'undefined' || (window.innerWidth >= 768 && window.innerHeight >= 640));
  const scale = (SCALED as string[]).includes(layer) ? (layer as ScaleLayer) : null;

  const num = (v: number) => {
    const shown = scale === 'wind' ? kmh(v) : v;
    // No thousands separator for hPa ("1013", not "1,013").
    return shown.toLocaleString(lang, { maximumFractionDigits: shown < 1 ? 1 : 0, useGrouping: scale !== 'pressure' });
  };
  const rangeText = (from?: number, to?: number) =>
    from === undefined ? t('legend.range.below', { to: num(to as number) })
      : to === undefined ? t('legend.range.above', { from: num(from) })
        : t('legend.range.between', { from: num(from), to: num(to) });

  const { start, end, time } = timeline;
  const ready = start !== null && end !== null && time !== null;
  const offsetH = timeline.offsetHours;
  const when = ready
    ? new Intl.DateTimeFormat(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(time * 1000))
    : '';
  const relative = !ready ? '' : offsetH === 0 ? t('panel.time.now') : offsetH > 0 ? t('panel.time.inHours', { count: offsetH }) : t('panel.time.hoursAgo', { count: -offsetH });

  if (!open) {
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[55] flex justify-center sm:bottom-6">
        <GameButton size="sm" color="blue" icon={<GameIcon name="cloud" size={20} />} onClick={() => setOpen(true)} className="pointer-events-auto !normal-case !tracking-normal">
          {t('panel.show')}{ready && offsetH !== 0 ? ` · ${relative}` : ''}
        </GameButton>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-2 z-[55] flex justify-center px-2 sm:bottom-6">
      <GamePanel
        as="section"
        aria-label={t(`legend.${scale ?? 'clouds'}.title`)}
        title={t(`legend.${scale ?? 'clouds'}.title`)}
        headerColor="blue"
        headerExtra={<GameIconButton label={t('panel.hide')} sprite="close" size={36} onClick={() => setOpen(false)} />}
        className="pointer-events-auto w-full max-w-[30rem] drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        bodyClassName="flex flex-col gap-2 px-1.5 pb-1.5 text-[#2b2f45]"
      >
        <p className="text-xs leading-snug">{t(`panel.what.${layer}`)}</p>

        {scale && (
          <ul className="grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-3" aria-label={t('panel.key', { unit: t(`legend.units.${scale}`) })}>
            {bandRanges(scale).map(({ band, from, to }) => (
              <li key={band.id} className="flex items-center gap-1.5 text-[11px] leading-tight">
                <span aria-hidden="true" className="h-3.5 w-5 shrink-0 rounded ring-1 ring-black/25" style={{ background: `rgb(${band.color.join(',')})` }} />
                <span>
                  <span className="font-extrabold">{t(`legend.${scale}.bands.${band.id}`)}</span>{' '}
                  <span className="whitespace-nowrap text-[#4a4f68]">
                    {rangeText(from, to)} {t(`legend.units.${scale}`)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {layer === 'pressure' && <p className="text-[11px] font-bold leading-snug">{t('legend.pressure.marks')}</p>}
        {layer === 'wind' && <p className="text-[11px] font-bold leading-snug">{t('legend.wind.arrows')}</p>}

        {/* Time on the map */}
        <div className="rounded-lg bg-[#2b2f45]/[0.06] px-2 py-1.5">
          {ready ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-extrabold">{t('panel.time.label')}</span>
                <span aria-live="polite">
                  <span className="font-black">{when}</span> <span className="text-[#4a4f68]">({relative})</span>
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <GameIconButton
                  label={timeline.playing ? t('panel.time.pause') : t('panel.time.play')}
                  size={36}
                  color={timeline.canPlay ? 'green' : 'grey'}
                  disabled={!timeline.canPlay}
                  title={timeline.canPlay ? undefined : t('panel.time.needsHigh')}
                  onClick={timeline.playing ? timeline.pause : timeline.play}
                >
                  {timeline.playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                </GameIconButton>
                <input
                  type="range"
                  min={start}
                  max={end}
                  step={HOUR}
                  value={time}
                  onChange={(e) => {
                    if (timeline.playing) timeline.pause();
                    timeline.setTime(Number(e.target.value));
                  }}
                  aria-label={t('panel.time.label')}
                  aria-valuetext={`${when} (${relative})`}
                  className="min-h-[36px] min-w-0 flex-1 accent-[#0b4f8a]"
                />
                <GameIconButton label={t('panel.time.toNow')} size={36} color="blue" disabled={offsetH === 0 && !timeline.playing} onClick={timeline.toNow}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </GameIconButton>
              </div>
              {!timeline.canPlay && <p className="mt-0.5 text-[10px] leading-snug text-[#4a4f68]">{t('panel.time.needsHigh')}</p>}
            </>
          ) : (
            <p role="status" className="text-xs font-semibold text-[#4a4f68]">{t('panel.time.loading')}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-[#4a4f68]">{t('hint')}</p>
          {lesson && (
            <GameButton size="sm" color="yellow" icon={<GameIcon name="book" size={18} />} onClick={lesson.open} className="!normal-case !tracking-normal">
              {t('panel.lesson')}
            </GameButton>
          )}
        </div>
      </GamePanel>
    </div>
  );
}
