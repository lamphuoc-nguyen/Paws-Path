import { Source, Layer } from 'react-map-gl/maplibre';

interface DensityHeatmapLayerProps {
  densityGeoJson: any;
}

export default function DensityHeatmapLayer({ densityGeoJson }: DensityHeatmapLayerProps) {
  if (!densityGeoJson) return null;

  return (
    <Source id="density-data" type="geojson" data={densityGeoJson}>
      <Layer
        id="density-fill"
        type="fill"
        paint={{
          'fill-color': [
            'interpolate',
            ['linear'],
            ['get', 'density_val'],
            500, '#fee5d9',
            2000, '#fcae91',
            5000, '#fb6a4a',
            10000, '#de2d26',
            25000, '#a50f15',
          ],
          'fill-opacity': [
            'interpolate',
            ['linear'],
            ['get', 'density_val'],
            500, 0.25,
            25000, 0.85,
          ],
          'fill-outline-color': 'transparent',
          'fill-antialias': false
        }}
      />
    </Source>
  );
}
