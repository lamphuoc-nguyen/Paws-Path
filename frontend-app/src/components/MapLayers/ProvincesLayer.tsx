import { useMemo } from 'react';
import { Source, Layer } from 'react-map-gl/maplibre';
import type { FeatureCollection } from 'geojson';
import type { ExpressionSpecification } from 'maplibre-gl';
import { CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';
import { regionFillColor } from '../../config/crossSectionThemes';
import type { ProvinceProgress } from '../../services/progressApi';

/** Each province in its region's colour (the Regions view). */
const REGION_FILL = regionFillColor('#34d399') as ExpressionSpecification;

interface ProvincesLayerProps {
  selectedCountry: string | null;
  currentZoom: number;
  provincesGeoJson: FeatureCollection | null;
  selectedProvince: string | null;
  /** Colour provinces by natural region (delta, highlands...). */
  showRegions?: boolean;
  /** Per-province discovery progress to colour borders & subtle territory glow. */
  provincesProgress?: readonly ProvinceProgress[];
}

/**
 * ProvincesLayer
 *
 * Living Atlas province polygons driven by discovery progress:
 *   - 0 (unexplored):  quiet dashed antique-parchment borders
 *   - 1 (in progress): solid warm amber-gold borders + gentle golden wash
 *   - 2 (mastered):    luminous emerald-mint borders + subtle emerald glow
 * Hovering or selecting a province lifts it with a bright gilded halo.
 */
export default function ProvincesLayer({
  selectedCountry,
  currentZoom,
  provincesGeoJson,
  selectedProvince,
  showRegions = false,
  provincesProgress,
}: ProvincesLayerProps) {
  const enrichedGeoJson = useMemo<FeatureCollection | null>(() => {
    if (!provincesGeoJson) return null;
    const bySlug = new Map<string, ProvinceProgress>();
    if (provincesProgress) {
      for (const p of provincesProgress) bySlug.set(p.provinceId, p);
    }
    return {
      ...provincesGeoJson,
      features: provincesGeoJson.features.map((f) => {
        const props = (f.properties ?? {}) as Record<string, unknown>;
        const slug = typeof props.slug === 'string' ? props.slug : '';
        const rec = slug ? bySlug.get(slug) : undefined;
        const found = rec?.currentDiscoveries ?? (typeof props.discoveredCount === 'number' ? props.discoveredCount : 0);
        const total = rec?.totalInteractables ?? (typeof props.totalCount === 'number' ? props.totalCount : 5);
        const progressState = total > 0 && found >= total ? 2 : found > 0 ? 1 : 0;
        return {
          ...f,
          properties: {
            ...props,
            progressState,
          },
        };
      }),
    };
  }, [provincesGeoJson, provincesProgress]);

  if (!selectedCountry || currentZoom < CROSS_SECTION_ZOOM_THRESHOLD - 2 || !enrichedGeoJson) {
    return null;
  }

  return (
    <Source
      id="provinces"
      type="geojson"
      data={enrichedGeoJson}
      generateId={true}
    >
      {/* Territory fill: natural regions when toggled on, otherwise subtle amber/emerald progress wash */}
      <Layer
        id="provinces-fill"
        type="fill"
        source="provinces"
        paint={{
          'fill-color': showRegions
            ? REGION_FILL
            : [
                'case',
                ['==', ['get', 'progressState'], 2],
                '#10b981',
                ['==', ['get', 'progressState'], 1],
                '#f59e0b',
                '#f5cb69',
              ],
          'fill-opacity': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            showRegions ? 0.65 : 0.26,
            ['boolean', ['feature-state', 'hover'], false],
            showRegions ? 0.72 : 0.3,
            showRegions
              ? 0.48
              : [
                  'match',
                  ['get', 'progressState'],
                  2,
                  0.16,
                  1,
                  0.11,
                  0.01,
                ],
          ],
        }}
      />

      {/* Quiet dashed antique-parchment borders for unexplored provinces */}
      <Layer
        id="provinces-border-base"
        type="line"
        source="provinces"
        paint={{
          'line-color': 'rgba(255, 245, 214, 0.48)',
          'line-width': 1.05,
          'line-dasharray': [3, 3],
          'line-opacity': [
            'case',
            ['>', ['get', 'progressState'], 0],
            0,
            0.72,
          ],
        }}
      />

      {/* Soft outer halo on in-progress (amber) and mastered (emerald) province borders */}
      <Layer
        id="provinces-border-progress-glow"
        type="line"
        source="provinces"
        filter={['>', ['get', 'progressState'], 0]}
        paint={{
          'line-color': [
            'case',
            ['==', ['get', 'progressState'], 2],
            '#10b981',
            '#f59e0b',
          ],
          'line-width': [
            'case',
            ['==', ['get', 'progressState'], 2],
            6.5,
            5,
          ],
          'line-blur': 3.2,
          'line-opacity': [
            'case',
            ['==', ['get', 'progressState'], 2],
            0.52,
            0.42,
          ],
        }}
      />

      {/* Crisp solid progress-coloured core borders (amber-gold in progress -> emerald-mint mastered) */}
      <Layer
        id="provinces-border-progress"
        type="line"
        source="provinces"
        filter={['>', ['get', 'progressState'], 0]}
        paint={{
          'line-color': [
            'case',
            ['==', ['get', 'progressState'], 2],
            '#34d399',
            '#fbbf24',
          ],
          'line-width': [
            'case',
            ['==', ['get', 'progressState'], 2],
            2.4,
            2.0,
          ],
          'line-opacity': [
            'case',
            ['==', ['get', 'progressState'], 2],
            0.96,
            0.9,
          ],
        }}
      />

      {/* Luminous golden outer glow on hovered or selected province */}
      <Layer
        id="provinces-border-glow"
        type="line"
        source="provinces"
        paint={{
          'line-color': '#f59e0b',
          'line-width': 7.5,
          'line-blur': 4,
          'line-opacity': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            0.7,
            ['boolean', ['feature-state', 'hover'], false],
            0.55,
            0,
          ],
        }}
      />

      {/* Crisp gilded core border on hovered or selected province */}
      <Layer
        id="provinces-border"
        type="line"
        source="provinces"
        paint={{
          'line-color': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            '#fef08a',
            '#fde047',
          ],
          'line-width': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            2.8,
            ['boolean', ['feature-state', 'hover'], false],
            2.4,
            0,
          ],
          'line-opacity': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            1.0,
            ['boolean', ['feature-state', 'hover'], false],
            0.95,
            0,
          ],
        }}
      />
    </Source>
  );
}
