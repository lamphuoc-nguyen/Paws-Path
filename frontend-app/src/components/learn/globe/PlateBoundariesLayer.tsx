import { useMemo } from 'react';
import { Layer, Source } from 'react-map-gl/maplibre';
import { useTranslation } from 'react-i18next';

import { PLATE_COLORS, PLATE_DATA_URL, PLATE_LABELS } from './plateBoundaries';

const kindColor = ['match', ['get', 'kind'], ...Object.entries(PLATE_COLORS).flat(), '#ffffff'] as unknown as string;
const width = (scale: number) => ['interpolate', ['linear'], ['zoom'], 1, 1.6 * scale, 4, 2.6 * scale, 8, 3.6 * scale] as unknown as number;
// Generalised to 0.1°, so the lines soften once the camera is close enough to see the difference.
const fade = (max: number) => ['interpolate', ['linear'], ['zoom'], 6, max, 10, max * 0.45] as unknown as number;

/**
 * Plate boundaries on the globe for the restless-earth tours and map questions: a soft glow and a
 * dark casing under each line, coloured by kind (sliding boundaries dashed), and the plate names.
 * The credit line lives in PlateLegend, which is shown with it.
 */
export default function PlateBoundariesLayer() {
  const { t } = useTranslation('learn');

  const labels = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: PLATE_LABELS.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        properties: { name: t(`globe.plates.names.${p.id}`), small: !!p.small },
      })),
    }),
    [t],
  );

  return (
    <>
      <Source id="plate-boundaries" type="geojson" data={PLATE_DATA_URL}>
        <Layer id="plate-glow" type="line" layout={{ 'line-cap': 'round', 'line-join': 'round' }} paint={{ 'line-color': kindColor, 'line-width': width(4), 'line-blur': width(3), 'line-opacity': fade(0.35) }} />
        <Layer id="plate-casing" type="line" layout={{ 'line-cap': 'round', 'line-join': 'round' }} paint={{ 'line-color': '#0f172a', 'line-width': width(1.9), 'line-opacity': fade(0.6) }} />
        <Layer
          id="plate-lines"
          type="line"
          filter={['!=', ['get', 'kind'], 'slide']}
          layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': kindColor, 'line-width': width(1), 'line-opacity': fade(1) }}
        />
        <Layer
          id="plate-lines-slide"
          type="line"
          filter={['==', ['get', 'kind'], 'slide']}
          paint={{ 'line-color': kindColor, 'line-width': width(1), 'line-opacity': fade(1), 'line-dasharray': [1.5, 1.2] }}
        />
      </Source>
      <Source id="plate-labels" type="geojson" data={labels}>
        <Layer
          id="plate-names"
          type="symbol"
          layout={{
            'text-field': ['get', 'name'],
            'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
            'text-transform': 'uppercase',
            'text-letter-spacing': 0.22,
            'text-max-width': 8,
            'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['get', 'small'], 9, 11], 4, ['case', ['get', 'small'], 12, 16]],
          }}
          // Warm orange, so plate names never read as country names.
          paint={{ 'text-color': '#fdba74', 'text-halo-color': '#1e293b', 'text-halo-width': 1.6, 'text-halo-blur': 0.5, 'text-opacity': ['interpolate', ['linear'], ['zoom'], 6, 1, 8, 0] }}
        />
      </Source>
    </>
  );
}
