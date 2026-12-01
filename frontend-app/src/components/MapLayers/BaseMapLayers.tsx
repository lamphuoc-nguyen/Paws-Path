import { Source, Layer, type LayerProps } from 'react-map-gl/maplibre';
import {
  countryBorderCasingLayer,
  countryBorderLayer,
  hoverFillLayer,
  hoverBorderGlowLayer,
  hoverBorderLayer,
  cityWeatherLabelLayer,
  weatherArrowLayer,
  pressureCentreLayer,
  seaLabelLayer,
  islandLabelLayer,
  customLabelsGeoJSON
} from '../../config/mapLayers';

interface BaseMapLayersProps {
  weatherLayer: string;
  /** While a country is selected the provinces layer owns hover, so the country highlight is hidden. */
  hideCountryHover?: boolean;
  cityWeatherLabels: GeoJSON.FeatureCollection;
  /** Wind arrows and pressure centres sampled from the weather layer (useWeatherMarks). */
  weatherMarks: GeoJSON.FeatureCollection;
}

export default function BaseMapLayers({ weatherLayer, cityWeatherLabels, weatherMarks, hideCountryHover = false }: BaseMapLayersProps) {
  const hoverLayout = { visibility: hideCountryHover ? 'none' : 'visible' } as const;
  return (
    <>
      <Source
        id="natural-earth"
        type="geojson"
        data="/data/ne_50m_admin_0_countries.json"
        // ISO_A2_EH: Natural Earth leaves ISO_A2 as "-99" for France and Norway (and a few disputed areas).
        promoteId="ISO_A2_EH"
      >
        <Layer {...countryBorderCasingLayer} />
        <Layer {...countryBorderLayer} />
        <Layer {...({ ...hoverFillLayer, layout: hoverLayout } as LayerProps)} />
        <Layer {...({ ...hoverBorderGlowLayer, layout: hoverLayout } as LayerProps)} />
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

      {weatherMarks.features.length > 0 && (
        <Source id="weather-marks" type="geojson" data={weatherMarks}>
          <Layer {...weatherArrowLayer} />
          <Layer {...pressureCentreLayer} />
        </Source>
      )}

      <Source id="custom-labels" type="geojson" data={customLabelsGeoJSON}>
        <Layer {...seaLabelLayer} />
        <Layer {...islandLabelLayer} />
      </Source>
    </>
  );
}
