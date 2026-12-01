import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import logo from '../../assets/LOGO.svg';
import earth from '../../assets/Erth.webp';
import SkinFrame, { skinStyle } from '../HUD/skin/SkinFrame';
import { UI_SKIN, UI_SPRITES } from '../HUD/skin/uiSkin';

/** The HUD's frame and sprite art, decoded up front so panels don't pop in blank. */
const GAME_ART = [...Object.values(UI_SKIN).map((p) => p.src), ...Object.values(UI_SPRITES)];

/** Shown at least this long, so the intro reads as an intro and not a flicker. */
const MIN_MS = 1500;
/** Never keep the player out longer than this, even if tiles are still streaming. */
const MAX_MS = 20000;

const STARS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 61 + 7) % 100}%`,
  delay: `${(i % 5) * 0.35}s`,
}));

type Props = {
  /** The basemap style has been fetched. */
  styleReady: boolean;
  /** MapLibre fired `load`. */
  mapLoaded: boolean;
  /** The first frame of tiles is drawn (MapLibre's first `idle`). */
  tilesReady: boolean;
};

/** Opening screen for the globe: fills its bar as the map and game art load, then fades away. */
export default function GlobeIntro({ styleReady, mapLoaded, tilesReady }: Props) {
  const { t } = useTranslation('mapui');
  const [artReady, setArtReady] = useState(false);
  const [minShown, setMinShown] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let alive = true;
    // A missing sprite must not block the intro, hence allSettled.
    Promise.allSettled(GAME_ART.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode();
    })).then(() => { if (alive) setArtReady(true); });
    const min = setTimeout(() => setMinShown(true), MIN_MS);
    const max = setTimeout(() => setTimedOut(true), MAX_MS);
    return () => { alive = false; clearTimeout(min); clearTimeout(max); };
  }, []);

  const steps = [
    { done: styleReady, label: t('intro.style') },
    { done: mapLoaded, label: t('intro.globe') },
    { done: artReady, label: t('intro.art') },
    { done: tilesReady, label: t('intro.tiles') },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const ready = timedOut || (doneCount === steps.length && minShown);
  const pct = ready ? 100 : Math.round((doneCount / steps.length) * 100);
  const status = steps.find((s) => !s.done)?.label ?? t('intro.ready');

  // Unmount after the fade so nothing sits over the globe.
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(id);
  }, [ready]);

  if (gone) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!ready}
      className={[
        'fixed inset-0 z-[150] flex flex-col items-center justify-center gap-6 overflow-hidden bg-ink px-4 transition-opacity duration-500',
        ready ? 'pointer-events-none opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      {STARS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute h-1.5 w-1.5 rounded-full bg-white motion-safe:animate-twinkle"
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
        />
      ))}

      <img src={logo} alt="" aria-hidden="true" className="relative h-10 sm:h-12" />
      <img
        src={earth}
        alt=""
        aria-hidden="true"
        width={560}
        height={604}
        className="relative h-auto w-[min(60vw,300px)] drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)] motion-safe:animate-float"
      />

      <div className="relative w-[min(80vw,360px)]">
        <SkinFrame
          skin="barTrack"
          role="progressbar"
          aria-label={t('intro.label')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="relative h-[26px] w-full"
        >
          {pct > 0 && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
              style={{ ...skinStyle('barFill'), width: `${pct}%`, minWidth: 8 }}
            />
          )}
        </SkinFrame>
        <p className="mt-3 text-center text-base font-bold text-white">{status}</p>
      </div>
    </div>
  );
}
