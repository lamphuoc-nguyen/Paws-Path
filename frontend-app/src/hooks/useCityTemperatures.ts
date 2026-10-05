import { useState, useRef, useCallback } from 'react';
import type { FeatureCollection, Point } from 'geojson';
import type { TemperaturePickAt, TemperatureLayer } from '@maptiler/weather';

export type CityLabelCollection = FeatureCollection<Point, { name: string; temperature: number }>;

export const EMPTY_LABELS: CityLabelCollection = { type: 'FeatureCollection', features: [] };

export function useCityTemperatures() {
  const [cityWeatherLabels, setCityWeatherLabels] = useState<CityLabelCollection>(EMPTY_LABELS);
  const sampleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sampleCityTemperatures = useCallback((
    mlMap: any,
    weatherLayer: string,
    layerInstance: any
  ) => {
    if (weatherLayer !== 'temp' || !mlMap || !layerInstance) return;

    // Throttled, not debounced: while the timeline plays, labels refresh every 300 ms instead of
    // waiting for it to stop. The sample reads the map when it runs, so nothing is missed.
    if (sampleTimeoutRef.current) return;

    sampleTimeoutRef.current = setTimeout(() => {
      sampleTimeoutRef.current = null;
      const styleLayers = mlMap.getStyle()?.layers ?? [];
      const placeLayerIds = styleLayers
        .filter((l: any) => {
          const id = l.id.toLowerCase();
          return l.type === 'symbol' &&
            (id.includes('city') || id.includes('town') || id.includes('village') || id.includes('suburb'));
        })
        .map((l: any) => l.id);

      if (placeLayerIds.length === 0) return;

      const visibleLabels = mlMap.queryRenderedFeatures(undefined, { layers: placeLayerIds });
      const labelsToProcess = visibleLabels.slice(0, 40);
      const seen = new Set<string>();

      const features: CityLabelCollection['features'] = labelsToProcess
        .map((label: any) => {
          if (label.geometry.type !== 'Point') return null;
          const [lng, lat] = label.geometry.coordinates as [number, number];
          const key = `${lng.toFixed(4)},${lat.toFixed(4)}`;
          if (seen.has(key)) return null;
          seen.add(key);

          const cityName =
            label.properties?.['name:en'] ||
            label.properties?.['name:latin'] ||
            label.properties?.['name'] ||
            label.properties?.['NAME'] || '';

          if (!cityName || cityName.trim() === '') return null;

          try {
            const result: TemperaturePickAt = (layerInstance as TemperatureLayer).pickAt(lng, lat);
            const temp = result ? Math.round(result.value) : null;
            if (temp === null || isNaN(temp)) return null;

            return {
              type: 'Feature' as const,
              geometry: label.geometry as { type: 'Point'; coordinates: [number, number] },
              properties: { name: cityName, temperature: temp },
            };
          } catch {
            return null;
          }
        })
        .filter((f: any): f is NonNullable<typeof f> => f !== null);

      setCityWeatherLabels({ type: 'FeatureCollection', features });
    }, 300);
  }, []);

  return { cityWeatherLabels, setCityWeatherLabels, sampleCityTemperatures };
}
