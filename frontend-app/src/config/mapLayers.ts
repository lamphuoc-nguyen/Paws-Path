import { type LayerProps } from 'react-map-gl/maplibre';
import { INTERACTIVE_COUNTRIES } from './mapConfig';

export const hoverFillLayer: LayerProps = {
  id: 'countries-hover-fill',
  type: 'fill',
  source: 'natural-earth',
  paint: {
    'fill-color': [
      'case',
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      'rgba(52, 211, 153, 0.25)',
      'rgba(100, 160, 255, 0.12)',
    ],
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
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
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      '#34d399',
      '#60a5fa',
    ],
    'line-width': [
      'case',
      ['in', ['get', 'ISO_A2'], ['literal', Object.keys(INTERACTIVE_COUNTRIES)]],
      2.5,
      1.5,
    ],
    'line-opacity': [
      'case',
      ['boolean', ['feature-state', 'hovered'], false],
      1,
      0,
    ],
  },
};

export const countryBorderLayer: LayerProps = {
  id: 'countries-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': 'rgba(255,255,255,0.08)',
    'line-width': 0.5,
  },
};

// ─── City Weather Label Layer ─────────────────────────────────────────────────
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
