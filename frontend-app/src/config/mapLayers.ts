import { type LayerProps } from 'react-map-gl/maplibre';
import { INTERACTIVE_COUNTRIES } from './mapConfig';

const INTERACTIVE_ISOS = Object.keys(INTERACTIVE_COUNTRIES);

export const hoverFillLayer: LayerProps = {
  id: 'countries-hover-fill',
  type: 'fill',
  source: 'natural-earth',
  paint: {
    'fill-color': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      'rgba(245, 200, 96, 0.24)',
      'rgba(125, 211, 252, 0.14)',
    ],
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
      0,
    ],
  },
};

/** Soft luminous golden halo beneath the hovered country border. */
export const hoverBorderGlowLayer: LayerProps = {
  id: 'countries-hover-border-glow',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      '#f59e0b',
      '#38bdf8',
    ],
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      7,
      4.5,
    ],
    'line-blur': 4,
    'line-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      0.62,
      0,
    ],
  },
};

export const hoverBorderLayer: LayerProps = {
  id: 'countries-hover-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      '#fef08a',
      '#bae6fd',
    ],
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      2.6,
      1.6,
    ],
    'line-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
      0,
    ],
  },
};

/** Warm sepia shadow casing under gilded country borders so they stay sharp on every basemap. */
export const countryBorderCasingLayer: LayerProps = {
  id: 'countries-border-casing',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': 'rgba(28, 13, 3, 0.58)',
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      3.4,
      1.2,
    ],
    'line-opacity': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      0.75,
      0.3,
    ],
  },
};

/** Gilded antique-gold borders for explorable countries; soft parchment hairlines for the rest. */
export const countryBorderLayer: LayerProps = {
  id: 'countries-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      '#f4ca68',
      'rgba(255, 244, 214, 0.28)',
    ],
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      1.45,
      0.6,
    ],
    'line-opacity': [
      'case',
      ['in', ['get', 'ISO_A2_EH'], ['literal', INTERACTIVE_ISOS]],
      0.86,
      0.45,
    ],
  },
};

// ─── City Weather Label Layer ─────────────────────────────────────────────────
/** Wind arrows over the wind map: point where the wind blows to, bigger when it's stronger. */
export const weatherArrowLayer: LayerProps = {
  id: 'weather-arrows',
  type: 'symbol',
  source: 'weather-marks',
  filter: ['==', ['get', 'kind'], 'arrow'],
  layout: {
    'icon-image': 'weather-arrow',
    'icon-rotate': ['get', 'rotate'],
    'icon-rotation-alignment': 'map',
    'icon-allow-overlap': true,
    'icon-ignore-placement': true,
    'icon-size': ['interpolate', ['linear'], ['get', 'speed'], 0, 0.45, 10, 0.75, 25, 1.05],
  },
  paint: { 'icon-opacity': 0.9 },
};

/** H and L pressure centres over the pressure map, with their value in hPa. */
export const pressureCentreLayer: LayerProps = {
  id: 'weather-pressure-centres',
  type: 'symbol',
  source: 'weather-marks',
  filter: ['==', ['get', 'kind'], 'pressure'],
  layout: {
    'icon-image': ['get', 'icon'],
    'icon-allow-overlap': true,
    'icon-size': 0.9,
    'text-field': ['concat', ['to-string', ['get', 'value']], ' hPa'],
    'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
    'text-size': 12,
    'text-offset': [0, 1.7],
    'text-anchor': 'top',
    'text-optional': true,
  },
  paint: { 'text-color': '#ffffff', 'text-halo-color': '#0f172a', 'text-halo-width': 1.5 },
};

export const cityWeatherLabelLayer: LayerProps = {
  id: 'city-weather-labels',
  type: 'symbol',
  source: 'city-weather-labels',
  minzoom: 4,
  layout: {
    'text-field': [
      'format',
      ['get', 'name'], { 'font-scale': 0.85 },
      '\n', {},
      ['concat', ['to-string', ['get', 'temperature']], '°'], { 'font-scale': 1.15 }
    ],
    'text-font': ['Noto Sans Regular', 'Arial Unicode MS Regular'],
    'text-anchor': 'top',
    'text-justify': 'center',
    'text-allow-overlap': false,
    'text-ignore-placement': false,
    'symbol-spacing': 300,
  },
  paint: {
    'text-color': '#FFFFFF',
    'text-halo-color': '#000000',
    'text-halo-width': 1.5,
    'text-halo-blur': 0.5,
  },
};

// ─── Custom Regional Labels ───────────────────────────────────────────────────

export const customLabelsGeoJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [114.0, 14.5] },
      properties: { name: 'Biển Đông (East Sea)', type: 'sea' }
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [112.0, 16.5] },
      properties: { name: 'Hoàng Sa', type: 'island' }
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [114.0, 10.0] },
      properties: { name: 'Trường Sa', type: 'island' }
    }
  ]
};

export const seaLabelLayer: LayerProps = {
  id: 'custom-sea-labels',
  type: 'symbol',
  filter: ['==', 'type', 'sea'],
  layout: {
    'text-field': ['get', 'name'],
    'text-font': ['Open Sans Italic', 'Arial Unicode MS Regular'],
    'text-size': ['interpolate', ['linear'], ['zoom'], 2, 11, 5, 16],
    'text-letter-spacing': 0.15,
    'text-allow-overlap': true,
    'text-ignore-placement': true,
  },
  paint: {
    'text-color': '#1e3a8a',
    'text-halo-color': '#ffffff',
    'text-halo-width': 2,
    'text-halo-blur': 1,
    'text-opacity': ['step', ['zoom'], 0, 3.5, 1],
  }
};

export const islandLabelLayer: LayerProps = {
  id: 'custom-island-labels',
  type: 'symbol',
  filter: ['==', 'type', 'island'],
  layout: {
    'text-field': ['get', 'name'],
    'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
    'text-size': 14,
    'text-allow-overlap': false,
    'text-ignore-placement': false,
  },
  paint: {
    'text-color': '#334155',
    'text-halo-color': '#ffffff',
    'text-halo-width': 1.5,
    'text-opacity': ['step', ['zoom'], 0, 5.0, 1],
  }
};
