import { useCallback, useEffect, useRef, useState } from 'react';

import type { ActiveWeatherLayers, GraphicsTier } from './useWeather';

/** Playback speed: one hour of weather per real second. */
const PLAY_FACTOR = 3600;

export interface WeatherTimeline {
  /** Data range and the time on the map, in unix seconds (null until the layer's data is in). */
  start: number | null;
  end: number | null;
  time: number | null;
  /** Whole hours between the map's time and now (negative = the past). */
  offsetHours: number;
  playing: boolean;
  /** Playing needs High graphics (the layers only animate there). */
  canPlay: boolean;
  setTime: (t: number) => void;
  play: () => void;
  pause: () => void;
  /** Back to the current time. */
  toNow: () => void;
}

type TimedLayer = {
  getAnimationStart(): number;
  getAnimationEnd(): number;
  getAnimationTime(): number;
  setAnimationTime(t: number): void;
  animateByFactor(f: number): void;
  on?(event: string, fn: (e: { time: number }) => void): void;
  off?(event: string, fn: (e: { time: number }) => void): void;
  onSourceReadyAsync?(): Promise<void>;
};

const nowSeconds = () => Date.now() / 1000;

/**
 * The weather layers' clock. Layers start at "now" (not at the start of their data, which can be
 * hours in the past), the player can scrub through the forecast, and on High graphics play it
 * forward. The wind particles follow the base layer's time.
 */
export function useWeatherTimeline(layers: ActiveWeatherLayers | null, graphicsTier: GraphicsTier): WeatherTimeline {
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);
  const [clock, setClock] = useState<{ time: number; offsetHours: number } | null>(null);
  const time = clock?.time ?? null;
  // The offset is worked out when the time changes (not while rendering, which must stay pure).
  const setTimeState = useCallback((t: number | null) => {
    setClock(t === null ? null : { time: t, offsetHours: Math.round((t - Date.now() / 1000) / 3600) });
  }, []);
  const [playing, setPlaying] = useState(false);
  const lastPush = useRef(0);
  const canPlay = graphicsTier === 'high';

  const all = useCallback(
    (): TimedLayer[] => (layers ? ([layers.base, layers.wind].filter(Boolean) as unknown as TimedLayer[]) : []),
    [layers]
  );

  useEffect(() => {
    const list = all();
    const primary = list[0];
    if (!primary) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRange(null);
      setTimeState(null);
      setPlaying(false);
      return;
    }
    let cancelled = false;

    const onTime = (e: { time: number }) => {
      // Keep the wind particles on the base layer's clock.
      for (const other of list.slice(1)) {
        if (Math.abs(other.getAnimationTime() - e.time) > 60) other.setAnimationTime(e.time);
      }
      const now = performance.now();
      if (now - lastPush.current > 200) {
        lastPush.current = now;
        setTimeState(e.time);
      }
    };

    const init = async () => {
      try {
        await Promise.all(list.map((l) => l.onSourceReadyAsync?.()));
      } catch {
        // Data failed to load: the layer shows its own error status; no timeline.
        return;
      }
      if (cancelled) return;
      const start = Math.max(...list.map((l) => l.getAnimationStart()));
      const end = Math.min(...list.map((l) => l.getAnimationEnd()));
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
      const t = Math.min(end, Math.max(start, nowSeconds()));
      list.forEach((l) => {
        l.animateByFactor(0);
        l.setAnimationTime(t);
      });
      setRange({ start, end });
      setTimeState(t);
      setPlaying(false);
      primary.on?.('tick', onTime);
      primary.on?.('animationTimeSet', onTime);
    };
    void init();

    return () => {
      cancelled = true;
      primary.off?.('tick', onTime);
      primary.off?.('animationTimeSet', onTime);
    };
  }, [all, setTimeState]);

  // Leaving High graphics stops playback.
  useEffect(() => {
    if (canPlay || !playing) return;
    all().forEach((l) => l.animateByFactor(0));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlaying(false);
  }, [canPlay, playing, all]);

  const setTime = useCallback(
    (t: number) => {
      all().forEach((l) => l.setAnimationTime(t));
      setTimeState(t);
    },
    [all, setTimeState]
  );
  const play = useCallback(() => {
    if (!canPlay) return;
    const list = all();
    // At the end of the forecast, start again from the beginning.
    if (range && time !== null && time >= range.end - 1800) list.forEach((l) => l.setAnimationTime(range.start));
    list.forEach((l) => l.animateByFactor(PLAY_FACTOR));
    setPlaying(true);
  }, [all, canPlay, range, time]);
  const pause = useCallback(() => {
    all().forEach((l) => l.animateByFactor(0));
    setPlaying(false);
    const primary = all()[0];
    if (primary) setTimeState(primary.getAnimationTime());
  }, [all, setTimeState]);
  const toNow = useCallback(() => {
    if (!range) return;
    all().forEach((l) => l.animateByFactor(0));
    setPlaying(false);
    setTime(Math.min(range.end, Math.max(range.start, nowSeconds())));
  }, [all, range, setTime]);

  return { start: range?.start ?? null, end: range?.end ?? null, time, offsetHours: clock?.offsetHours ?? 0, playing, canPlay, setTime, play, pause, toNow };
}
