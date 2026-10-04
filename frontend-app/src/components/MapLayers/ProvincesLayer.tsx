import { Source, Layer } from 'react-map-gl/maplibre';
import type { FeatureCollection } from 'geojson';
import type { ExpressionSpecification } from 'maplibre-gl';
import { CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';
import { regionFillColor } from '../../config/crossSectionThemes';

/** Each province in its region's colour (the Regions view). */
const REGION_FILL = regionFillColor('#34d399') as ExpressionSpecification;

interface ProvincesLayerProps {
  selectedCountry: string | null;
  currentZoom: number;
  provincesGeoJson: FeatureCollection | null;
  selectedProvince: string | null;
  /** Colour provinces by natural region (delta, highlands...). */
  showRegions?: boolean;
}

export default function ProvincesLayer({
  selectedCountry,
  currentZoom,
  provincesGeoJson,
  selectedProvince,
  showRegions = false,
}: ProvincesLayerProps) {
  if (!selectedCountry || currentZoom < CROSS_SECTION_ZOOM_THRESHOLD - 2 || !provincesGeoJson) {
    return null;
  }

  return (
    <Source
      id="provinces"
      type="geojson"
      data={provincesGeoJson}
      generateId={true}
    >
      <Layer
        id="provinces-fill"
        type="fill"
        source="provinces"
        paint={{
          'fill-color': showRegions ? REGION_FILL : '#34d399',
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            showRegions ? 0.7 : 0.4,
            showRegions ? 0.5 : 0.01
          ],
        }}
      />

      <Layer
        id="provinces-border"
        type="line"
        source="provinces"
        paint={{
          'line-color': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            '#facc15',
            '#34d399',
          ],
          'line-width': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            3,
            ['boolean', ['feature-state', 'hover'], false],
            3,
            0.5
          ],
          'line-opacity': [
            'case',
            ['==', ['get', 'slug'], selectedProvince ?? ''],
            1.0,
            ['boolean', ['feature-state', 'hover'], false],
            1.0,
            0.2
          ]
        }}
      />
    </Source>
  );
}
