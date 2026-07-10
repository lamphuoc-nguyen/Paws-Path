import { Source, Layer } from 'react-map-gl/maplibre';
import { CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';

interface ProvincesLayerProps {
  selectedCountry: string | null;
  currentZoom: number;
  provincesGeoJson: any;
  selectedProvince: string | null;
}

export default function ProvincesLayer({
  selectedCountry,
  currentZoom,
  provincesGeoJson,
  selectedProvince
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
          'fill-color': '#34d399',
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            0.4,
            0.01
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
