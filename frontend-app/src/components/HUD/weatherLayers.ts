import type { WeatherLayer } from '../../hooks/useWeather';
import type { GameColor } from './skin/uiSkin';

/**
 * Weather layer options shown by WeatherPanel. Labels live in the `province`
 * i18n namespace under `weather.layers.<id>`; `color` is the pack button colour
 * used when the layer is active.
 */
export const WEATHER_LAYERS: ReadonlyArray<{
  id: WeatherLayer;
  emoji: string;
  color: GameColor;
}> = [
  { id: 'none', emoji: '✕', color: 'yellow' },
  { id: 'clouds', emoji: '☁️', color: 'blue' },
  { id: 'precipitation', emoji: '🌧️', color: 'blue' },
  { id: 'temp', emoji: '🌡️', color: 'red' },
  { id: 'wind', emoji: '💨', color: 'green' },
];
