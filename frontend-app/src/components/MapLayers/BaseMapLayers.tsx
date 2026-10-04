import { Source, Layer, type LayerProps } from 'react-map-gl/maplibre';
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
  /** While a country is selected the provinces layer owns hover, so the country highlight is hidden. */
  hideCountryHover?: boolean;
  cityWeatherLabels: GeoJSON.FeatureCollection;
}

export default function BaseMapLayers({ weatherLayer, cityWeatherLabels, hideCountryHover = false }: BaseMapLayersProps) {
  const hoverLayout = { visibility: hideCountryHover ? 'none' : 'visible' } as const;
  return (
    <>
      <Source
        id="natural-earth"
        type="geojson"
        data="/data/ne_50m_admin_0_countries.json"
        promoteId="ISO_A2"
      >
        <Layer {...countryBorderLayer} />
        <Layer {...({ ...hoverFillLayer, layout: hoverLayout } as LayerProps)} />
        <Layer {...({ ...hoverBorderLayer, layout: hoverLayout } as LayerProps)} />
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
