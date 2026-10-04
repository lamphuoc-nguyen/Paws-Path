import { useEffect, useState } from 'react';

import { fetchWeatherAt } from '../services/weatherProbeApi';
import type { WeatherProbe } from '../services/weatherProbeApi';
import type { SkyKind } from '../utils/weatherExplain';

/** The weather right now at a spot (null while loading, or when it couldn't be fetched). */
export function useLiveWeather(lat: number | undefined, lng: number | undefined): WeatherProbe | null {
  const [probe, setProbe] = useState<{ key: string; data: WeatherProbe } | null>(null);
  const key = lat === undefined || lng === undefined ? null : `${lat.toFixed(2)},${lng.toFixed(2)}`;
  useEffect(() => {
    if (lat === undefined || lng === undefined || key === null) return;
    const ctrl = new AbortController();
    fetchWeatherAt(lat, lng, ctrl.signal)
      .then((data) => setProbe({ key, data }))
      .catch(() => undefined); // offline: the sky keeps its usual look
    return () => ctrl.abort();
  }, [lat, lng, key]);
  return probe && probe.key === key ? probe.data : null;
}

export const SKY_EMOJI: Record<SkyKind, string> = {
  clear: '☀️', partly: '⛅', cloudy: '☁️', fog: '🌫️', drizzle: '🌦️', rain: '🌧️', showers: '🌦️', snow: '❄️', thunder: '⛈️',
};
