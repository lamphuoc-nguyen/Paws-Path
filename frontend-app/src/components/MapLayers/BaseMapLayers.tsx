import { Source, Layer } from 'react-map-gl/maplibre';
import {
  countryBorderLayer,
  hoverFillLayer,
  hoverBorderLayer,
  cityWeatherLabelLayer,
  seaLabelLayer,
  islandLabelLayer,
  customLabelsGeoJSON
} from '../../config/mapLayers';

interface BaseMapLayersProps {
  weatherLayer: string;
  cityWeatherLabels: GeoJSON.FeatureCollection;
}

export default function BaseMapLayers({ weatherLayer, cityWeatherLabels }: BaseMapLayersProps) {
  return (
    <>
      <Source
        id="natural-earth"
        type="geojson"
        data="/data/ne_50m_admin_0_countries.json"
        promoteId="ISO_A2"
      >
        <Layer {...countryBorderLayer} />
        <Layer {...hoverFillLayer} />
        <Layer {...hoverBorderLayer} />
      </Source>

      {weatherLayer === 'temp' && cityWeatherLabels?.features?.length > 0 && (
        <Source
          id="city-weather-labels"
          type="geojson"
          data={cityWeatherLabels}
        >
          <Layer {...cityWeatherLabelLayer} />
        </Source>
      )}

      <Source id="custom-labels" type="geojson" data={customLabelsGeoJSON}>
        <Layer {...seaLabelLayer} />
        <Layer {...islandLabelLayer} />
      </Source>
    </>
  );
}
