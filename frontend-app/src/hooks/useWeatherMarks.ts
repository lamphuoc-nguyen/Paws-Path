import { useEffect, useState } from 'react';
import type { FeatureCollection, Point } from 'geojson';

import { PRESSURE_HIGH_MIN, PRESSURE_LOW_MAX } from '../config/weatherScales';
import type { PressureLayer, WindLayer } from '@maptiler/weather';

import type { ActiveWeatherLayers, WeatherLayer } from './useWeather';

export type WeatherMarkProps =
  | { kind: 'arrow'; rotate: number; speed: number }
  | { kind: 'pressure'; icon: string; value: number };

export type WeatherMarks = FeatureCollection<Point, WeatherMarkProps>;

export const EMPTY_MARKS: WeatherMarks = { type: 'FeatureCollection', features: [] };

/** Screen spacing of the samples (px). */
const ARROW_STEP = 72;
const PRESSURE_STEP = 48;

type MapLike = {
  getCanvas(): HTMLCanvasElement;
  unproject(p: [number, number]): { lng: number; lat: number };
  project(ll: [number, number]): { x: number; y: number };
  hasImage(id: string): boolean;
  addImage(id: string, img: { width: number; height: number; data: Uint8ClampedArray }, opts?: { pixelRatio?: number }): void;
  on(e: string, fn: (ev: { id: string }) => void): void;
  off(e: string, fn: (ev: { id: string }) => void): void;
};

/** Draws an icon on a canvas and returns its pixels (2x for sharp icons). */
function icon(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx, size);
  return { width: size, height: size, data: ctx.getImageData(0, 0, size, size).data };
}

const ARROW_ICON = 'weather-arrow';
/** Image ids for the pressure centres: the letter follows the language (H/L, or C/T in Vietnamese). */
const pressureIcon = (kind: 'high' | 'low', letter: string) => `pressure-${kind}-${letter}`;

function iconMakers(letters: PressureLetters): Record<string, () => ReturnType<typeof icon>> {
  return {
    [ARROW_ICON]: makeArrow,
    [pressureIcon('high', letters.high)]: () => letter(letters.high, '#c2410c'),
    [pressureIcon('low', letters.low)]: () => letter(letters.low, '#1d4ed8'),
  };
}

export interface PressureLetters {
  high: string;
  low: string;
}

// Points north; the layer rotates it to the direction the wind blows towards.
const makeArrow = () =>
    icon(48, (ctx, s) => {
      ctx.beginPath();
      ctx.moveTo(s / 2, 4);
      ctx.lineTo(s - 12, s / 2);
      ctx.lineTo(s / 2 + 5, s / 2 - 3);
      ctx.lineTo(s / 2 + 5, s - 4);
      ctx.lineTo(s / 2 - 5, s - 4);
      ctx.lineTo(s / 2 - 5, s / 2 - 3);
      ctx.lineTo(12, s / 2);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fill();
    });

function letter(text: string, color: string) {
  return icon(56, (ctx, s) => {
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 2 - 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = `900 ${Math.round(s * 0.55)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, s / 2, s / 2 + 2);
  });
}

function ensureIcons(map: MapLike, makers: Record<string, () => ReturnType<typeof icon>>) {
  for (const [id, make] of Object.entries(makers)) {
    if (map.hasImage(id)) continue;
    const img = make();
    if (img) map.addImage(id, img, { pixelRatio: 2 });
  }
}

/** Grid of screen points that are really on the globe (not in space around it), with their lng/lat. */
function grid(map: MapLike, step: number) {
  const canvas = map.getCanvas();
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const cols = Math.max(1, Math.floor(w / step));
  const rows = Math.max(1, Math.floor(h / step));
  const ox = (w - (cols - 1) * step) / 2;
  const oy = (h - (rows - 1) * step) / 2;
  const cells: ({ lng: number; lat: number } | null)[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: ({ lng: number; lat: number } | null)[] = [];
    for (let c = 0; c < cols; c++) {
      const x = ox + c * step;
      const y = oy + r * step;
      const ll = map.unproject([x, y]);
      const back = map.project([ll.lng, ll.lat]);
      row.push(Math.hypot(back.x - x, back.y - y) < 2 && Math.abs(ll.lat) < 85 ? ll : null);
    }
    cells.push(row);
  }
  return cells;
}

function arrows(map: MapLike, wind: WindLayer): WeatherMarks['features'] {
  const out: WeatherMarks['features'] = [];
  for (const row of grid(map, ARROW_STEP)) {
    for (const ll of row) {
      if (!ll) continue;
      const v = wind.pickAt(ll.lng, ll.lat);
      if (!v || !Number.isFinite(v.directionAngle) || v.speedMetersPerSecond < 0.5) continue;
      out.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [ll.lng, ll.lat] },
        properties: { kind: 'arrow', rotate: v.directionAngle, speed: v.speedMetersPerSecond },
      });
    }
  }
  return out;
}

/** Local pressure minima/maxima on a coarse grid, kept only if clearly low or high. */
function pressureCentres(map: MapLike, layer: PressureLayer, letters: PressureLetters): WeatherMarks['features'] {
  const cells = grid(map, PRESSURE_STEP);
  const values = cells.map((row) => row.map((ll) => (ll ? layer.pickAt(ll.lng, ll.lat)?.value ?? null : null)));
  const out: WeatherMarks['features'] = [];
  for (let r = 1; r < cells.length - 1; r++) {
    for (let c = 1; c < cells[r].length - 1; c++) {
      const v = values[r][c];
      const ll = cells[r][c];
      if (v === null || !ll) continue;
      let isMin = true;
      let isMax = true;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const n = values[r + dr][c + dc];
          if (n === null) {
            isMin = false;
            isMax = false;
            continue;
          }
          if (n < v) isMin = false;
          if (n > v) isMax = false;
        }
      }
      const mark =
        isMin && v <= PRESSURE_LOW_MAX ? pressureIcon('low', letters.low)
          : isMax && v >= PRESSURE_HIGH_MIN ? pressureIcon('high', letters.high)
            : null;
      if (mark) {
        out.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [ll.lng, ll.lat] },
          properties: { kind: 'pressure', icon: mark, value: Math.round(v) },
        });
      }
    }
  }
  // A flat centre can tie across neighbouring cells: keep one mark per centre (the most extreme).
  const kept: typeof out = [];
  const sorted = [...out].sort((a, b) => {
    const pa = a.properties as { icon: string; value: number };
    const pb = b.properties as { icon: string; value: number };
    return pa.icon.includes('low') ? pa.value - pb.value : pb.value - pa.value;
  });
  for (const f of sorted) {
    const p = map.project(f.geometry.coordinates as [number, number]);
    const icon = (f.properties as { icon: string }).icon;
    const near = kept.some((k) => {
      if ((k.properties as { icon: string }).icon !== icon) return false;
      const q = map.project(k.geometry.coordinates as [number, number]);
      return Math.hypot(p.x - q.x, p.y - q.y) < PRESSURE_STEP * 3;
    });
    if (!near) kept.push(f);
  }
  return kept;
}

/**
 * Marks drawn over the weather layers from their data: wind arrows on the wind map (so the direction
 * shows on every graphics setting, not only as moving particles on High), and H/L centres on the
 * pressure map. Re-sampled when the map stops moving and when the timeline changes.
 */
export function useWeatherMarks(
  map: MapLike | null,
  layers: ActiveWeatherLayers | null,
  weatherLayer: WeatherLayer,
  time: number | null,
  letters: PressureLetters,
): WeatherMarks {
  const [marks, setMarks] = useState<WeatherMarks>(EMPTY_MARKS);
  const wind = weatherLayer === 'wind' ? layers?.wind ?? null : null;
  const pressure = weatherLayer === 'pressure' ? (layers?.base as PressureLayer | null | undefined) ?? null : null;
  const source = wind ?? pressure;
  const { high, low } = letters;

  useEffect(() => {
    if (!map || !source) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMarks(EMPTY_MARKS);
      return;
    }
    const makers = iconMakers({ high, low });
    ensureIcons(map, makers);
    // A style switch (e.g. to the dark basemap) drops added images: add them back when asked for.
    const onMissing = (e: { id: string }) => {
      if (makers[e.id]) ensureIcons(map, makers);
    };
    map.on('styleimagemissing', onMissing);

    let timer: ReturnType<typeof setTimeout> | null = null;
    let retries = 0;
    const sample = () => {
      timer = null;
      const features = wind ? arrows(map, wind) : pressure ? pressureCentres(map, pressure, { high, low }) : [];
      setMarks({ type: 'FeatureCollection', features });
      // Tiles may still be loading: try again a few times until there is data.
      if (features.length === 0 && retries++ < 8) timer = setTimeout(sample, 800);
    };
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(sample, 150);
    };
    schedule();
    map.on('moveend', schedule);
    return () => {
      map.off('moveend', schedule);
      map.off('styleimagemissing', onMissing);
      if (timer) clearTimeout(timer);
    };
    // `time`: re-sample when the timeline moves.
  }, [map, source, wind, pressure, time, high, low]);

  return marks;
}
