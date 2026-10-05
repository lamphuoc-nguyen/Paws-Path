/**
 * Colour scales for the globe's weather layers, and the on-map legend built from them. The map's
 * colour ramps and the legend come from the same bands, so they can't disagree.
 *
 * Values are in the weather data's own units: °C, mm per hour, metres per second, hPa. The legend
 * shows wind in km/h (Beaufort bands, as in the wind lesson).
 */

export type ScaleLayer = 'temp' | 'precipitation' | 'wind' | 'pressure';

type Rgb = [number, number, number];

export interface Band {
  /** i18n key under `weather.legend.<layer>.bands`. */
  id: string;
  /** Lower bound (inclusive); the first band has none. */
  from?: number;
  color: Rgb;
}

export interface WeatherScale {
  bands: Band[];
  /** Colour ramp stops for the map layer: [value, [r, g, b, alpha]]. */
  stops: [number, [number, number, number, number]][];
}

/** km/h for a Beaufort bound in m/s (the legend's unit). Rounded up, which gives exactly the
 *  Beaufort km/h bounds (6, 20, 39, 62, 89, 118). */
export const kmh = (ms: number) => Math.ceil(ms * 3.6 - 1e-9);

export const WEATHER_SCALES: Record<ScaleLayer, WeatherScale> = {
  // More steps between 18 and 35 °C, so warm and hot tropical places don't all look the same.
  temp: {
    bands: [
      { id: 'freezing', color: [69, 117, 180] },
      { id: 'cold', from: 0, color: [116, 173, 209] },
      { id: 'cool', from: 10, color: [171, 217, 233] },
      { id: 'mild', from: 18, color: [217, 239, 179] },
      { id: 'warm', from: 23, color: [254, 224, 144] },
      { id: 'hot', from: 27, color: [253, 174, 97] },
      { id: 'veryHot', from: 31, color: [244, 109, 67] },
      { id: 'extreme', from: 35, color: [190, 24, 43] },
    ],
    stops: [
      [-20, [49, 54, 149, 255]],
      [-10, [69, 117, 180, 255]],
      [0, [116, 173, 209, 255]],
      [10, [171, 217, 233, 255]],
      [18, [217, 239, 179, 255]],
      [23, [254, 224, 144, 255]],
      [27, [253, 174, 97, 255]],
      [31, [244, 109, 67, 255]],
      [35, [215, 48, 39, 255]],
      [45, [140, 0, 30, 255]],
    ],
  },
  // UK Met Office rain rates (light < 2.5, moderate 2.5-10, heavy 10-50, violent > 50 mm/h), with
  // light rain bright enough to see on the dark basemap.
  precipitation: {
    bands: [
      { id: 'light', from: 0.1, color: [96, 205, 255] },
      { id: 'moderate', from: 2.5, color: [40, 120, 255] },
      { id: 'heavy', from: 10, color: [255, 196, 0] },
      { id: 'veryHeavy', from: 25, color: [255, 80, 40] },
      { id: 'violent', from: 50, color: [200, 60, 220] },
    ],
    stops: [
      [0, [96, 205, 255, 0]],
      [0.1, [96, 205, 255, 150]],
      [1, [96, 205, 255, 215]],
      [2.5, [40, 120, 255, 235]],
      [10, [255, 196, 0, 255]],
      [25, [255, 80, 40, 255]],
      [50, [200, 60, 220, 255]],
    ],
  },
  // Beaufort bands (m/s): 0-1 calm, 2-3 light, 4-5 moderate, 6-7 strong, 8-9 gale, 10-11 storm, 12 typhoon.
  wind: {
    bands: [
      { id: 'calm', color: [214, 222, 235] },
      { id: 'light', from: 1.6, color: [134, 197, 255] },
      { id: 'moderate', from: 5.5, color: [72, 201, 176] },
      { id: 'strong', from: 10.8, color: [250, 204, 21] },
      { id: 'gale', from: 17.2, color: [249, 115, 22] },
      { id: 'storm', from: 24.5, color: [220, 38, 38] },
      { id: 'typhoon', from: 32.7, color: [147, 51, 234] },
    ],
    stops: [
      [0, [214, 222, 235, 255]],
      [1.6, [134, 197, 255, 255]],
      [5.5, [72, 201, 176, 255]],
      [10.8, [250, 204, 21, 255]],
      [17.2, [249, 115, 22, 255]],
      [24.5, [220, 38, 38, 255]],
      [32.7, [147, 51, 234, 255]],
    ],
  },
  // Sea-level pressure (hPa); 1013 is the world average. Low = rising air (clouds, rain, storms),
  // high = sinking air (clear, settled weather).
  pressure: {
    bands: [
      { id: 'veryLow', color: [88, 28, 135] },
      { id: 'low', from: 995, color: [59, 130, 246] },
      { id: 'normal', from: 1008, color: [203, 213, 225] },
      { id: 'high', from: 1016, color: [251, 191, 36] },
      { id: 'veryHigh', from: 1025, color: [234, 88, 12] },
    ],
    stops: [
      [970, [88, 28, 135, 255]],
      [995, [59, 130, 246, 255]],
      [1008, [147, 197, 253, 255]],
      [1013, [203, 213, 225, 255]],
      [1016, [253, 224, 71, 255]],
      [1025, [251, 146, 60, 255]],
      [1040, [194, 65, 12, 255]],
    ],
  },
};

/** "from"-"to" range of each band, for the legend (`undefined` = open-ended). */
export function bandRanges(layer: ScaleLayer): { band: Band; from?: number; to?: number }[] {
  const bands = WEATHER_SCALES[layer].bands;
  return bands.map((band, i) => ({ band, from: band.from, to: bands[i + 1]?.from }));
}

/** Pressure centres: a local minimum below this is marked L, a local maximum above HIGH_MIN is H. */
export const PRESSURE_LOW_MAX = 1008;
export const PRESSURE_HIGH_MIN = 1018;
