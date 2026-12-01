import { useEffect, useMemo, useRef } from 'react';
import { Layer, Source, useMap } from 'react-map-gl/maplibre';
import type { GeoJSONSource, MapStyleImageMissingEvent } from 'maplibre-gl';

import { GLOBE_SPRITE_IDS, registerGlobeImages } from '../../config/globeTextures';
import type { MapVariant } from '../HUD/StyleSwitcher';
import type { WeatherLayer } from '../../hooks/useWeather';

const ATLAS_SOURCE_ID = 'custom-living-atlas-src';
const ROVERS_SOURCE_ID = 'custom-living-rovers-src';
const CLOUDS_SOURCE_ID = 'custom-living-clouds-src';

interface RoverSpec {
  id: string;
  icon: string;
  /** Base longitude and latitude in degrees. */
  lng: number;
  lat: number;
  /** Horizontal drift speed (deg/sec) or gentle loop amplitude (deg). */
  driftLng: number;
  bobLat: number;
  periodSec: number;
  phase: number;
  scale: number;
  /** If true, circles around its home ocean rather than wrapping 360° around the Earth. */
  loop?: boolean;
}

interface CloudSpec {
  id: string;
  icon: string;
  lng: number;
  lat: number;
  /** Eastward (+) in mid-latitudes, westward (-) along equatorial trade winds. */
  speedLng: number;
  scale: number;
  opacity: number;
}

/** Static storybook atlas accents placed in wide open ocean basins & broad natural regions. */
const STATIC_ATLAS_FEATURES: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: [
    // Ornate golden explorer compass roses in major open oceans
    { type: 'Feature', geometry: { type: 'Point', coordinates: [76, -24] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.72 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-142, -16] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.74 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-28, -22] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.68 } },
    // Cute Antarctica penguins on ice floes
    { type: 'Feature', geometry: { type: 'Point', coordinates: [68, -71] }, properties: { icon: GLOBE_SPRITE_IDS.penguin, scale: 0.52 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-48, -73] }, properties: { icon: GLOBE_SPRITE_IDS.penguin, scale: 0.52 } },
    // Friendly desert camels in open Sahara & Arabian Desert
    { type: 'Feature', geometry: { type: 'Point', coordinates: [6, 23] }, properties: { icon: GLOBE_SPRITE_IDS.camel, scale: 0.48 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [50, 20] }, properties: { icon: GLOBE_SPRITE_IDS.camel, scale: 0.44 } },
  ],
};

/** Living ocean & sky explorers that gently cruise and bob across the 3D globe. */
const ROVERS: readonly RoverSpec[] = [
  // Friendly spouting blue whales in open ocean basins
  { id: 'whale-indian', icon: GLOBE_SPRITE_IDS.whale, lng: 82, lat: -10, driftLng: 4.5, bobLat: 1.6, periodSec: 28, phase: 0.2, scale: 0.54, loop: true },
  { id: 'whale-pacific', icon: GLOBE_SPRITE_IDS.whale, lng: 158, lat: 14, driftLng: 6.0, bobLat: 1.8, periodSec: 34, phase: 1.9, scale: 0.56, loop: true },
  { id: 'whale-atlantic', icon: GLOBE_SPRITE_IDS.whale, lng: -34, lat: 24, driftLng: 5.5, bobLat: 1.5, periodSec: 32, phase: 3.7, scale: 0.52, loop: true },

  // Red-and-white explorer sailboats cruising warm seas
  { id: 'boat-east-sea', icon: GLOBE_SPRITE_IDS.sailboat, lng: 116, lat: 8, driftLng: 2.8, bobLat: 1.2, periodSec: 22, phase: 0.8, scale: 0.46, loop: true },
  { id: 'boat-arabian', icon: GLOBE_SPRITE_IDS.sailboat, lng: 64, lat: 10, driftLng: 3.8, bobLat: 1.4, periodSec: 26, phase: 2.5, scale: 0.48, loop: true },
  { id: 'boat-coral', icon: GLOBE_SPRITE_IDS.sailboat, lng: 156, lat: -18, driftLng: 4.2, bobLat: 1.3, periodSec: 25, phase: 4.1, scale: 0.48, loop: true },
  { id: 'boat-atlantic', icon: GLOBE_SPRITE_IDS.sailboat, lng: -44, lat: 36, driftLng: 4.8, bobLat: 1.4, periodSec: 29, phase: 5.2, scale: 0.46, loop: true },

  // Playful jumping dolphins
  { id: 'dolphin-bay', icon: GLOBE_SPRITE_IDS.dolphin, lng: 90, lat: 6, driftLng: 2.6, bobLat: 1.1, periodSec: 18, phase: 1.1, scale: 0.42, loop: true },
  { id: 'dolphin-phil', icon: GLOBE_SPRITE_IDS.dolphin, lng: 134, lat: 18, driftLng: 3.4, bobLat: 1.2, periodSec: 20, phase: 3.3, scale: 0.44, loop: true },
  { id: 'dolphin-carib', icon: GLOBE_SPRITE_IDS.dolphin, lng: -74, lat: 16, driftLng: 3.2, bobLat: 1.0, periodSec: 19, phase: 4.9, scale: 0.42, loop: true },

  // Colorful explorer hot-air balloons drifting gently over scenic regions
  { id: 'balloon-asia', icon: GLOBE_SPRITE_IDS.balloon, lng: 96, lat: 32, driftLng: 3.5, bobLat: 2.0, periodSec: 26, phase: 0.4, scale: 0.48, loop: true },
  { id: 'balloon-europe', icon: GLOBE_SPRITE_IDS.balloon, lng: 14, lat: 48, driftLng: 3.2, bobLat: 1.6, periodSec: 24, phase: 2.1, scale: 0.46, loop: true },
  { id: 'balloon-africa', icon: GLOBE_SPRITE_IDS.balloon, lng: 24, lat: -8, driftLng: 3.6, bobLat: 1.8, periodSec: 28, phase: 3.8, scale: 0.48, loop: true },
  { id: 'balloon-sa', icon: GLOBE_SPRITE_IDS.balloon, lng: -60, lat: -14, driftLng: 3.8, bobLat: 2.0, periodSec: 30, phase: 5.4, scale: 0.48, loop: true },

  // Gentle sunlit ocean glints
  { id: 'glint-1', icon: GLOBE_SPRITE_IDS.sparkle, lng: 68, lat: -4, driftLng: 0, bobLat: 0.3, periodSec: 4.5, phase: 0.0, scale: 0.42, loop: true },
  { id: 'glint-2', icon: GLOBE_SPRITE_IDS.sparkle, lng: 102, lat: -16, driftLng: 0, bobLat: 0.3, periodSec: 5.2, phase: 1.3, scale: 0.38, loop: true },
  { id: 'glint-3', icon: GLOBE_SPRITE_IDS.sparkle, lng: 144, lat: 4, driftLng: 0, bobLat: 0.3, periodSec: 4.8, phase: 2.7, scale: 0.44, loop: true },
  { id: 'glint-4', icon: GLOBE_SPRITE_IDS.sparkle, lng: 126, lat: 24, driftLng: 0, bobLat: 0.3, periodSec: 5.5, phase: 3.9, scale: 0.36, loop: true },
  { id: 'glint-5', icon: GLOBE_SPRITE_IDS.sparkle, lng: -24, lat: 12, driftLng: 0, bobLat: 0.3, periodSec: 4.6, phase: 4.6, scale: 0.4, loop: true },
  { id: 'glint-6', icon: GLOBE_SPRITE_IDS.sparkle, lng: -120, lat: 8, driftLng: 0, bobLat: 0.3, periodSec: 5.1, phase: 5.8, scale: 0.42, loop: true },
];

/** Fluffy storybook cumulus clouds drifting along Earth's real trade-wind & westerly belts. */
const CLOUDS: readonly CloudSpec[] = [
  { id: 'c1', icon: GLOBE_SPRITE_IDS.cloud1, lng: 56, lat: 42, speedLng: 0.55, scale: 0.72, opacity: 0.72 },
  { id: 'c2', icon: GLOBE_SPRITE_IDS.cloud2, lng: 118, lat: 46, speedLng: 0.48, scale: 0.66, opacity: 0.68 },
  { id: 'c3', icon: GLOBE_SPRITE_IDS.cloud1, lng: -165, lat: 38, speedLng: 0.62, scale: 0.78, opacity: 0.74 },
  { id: 'c4', icon: GLOBE_SPRITE_IDS.cloud2, lng: -88, lat: 44, speedLng: 0.52, scale: 0.68, opacity: 0.68 },
  { id: 'c5', icon: GLOBE_SPRITE_IDS.cloud1, lng: -12, lat: 52, speedLng: 0.6, scale: 0.7, opacity: 0.66 },
  // Tropical trade winds drift gently westward!
  { id: 'c6', icon: GLOBE_SPRITE_IDS.cloud2, lng: 88, lat: -2, speedLng: -0.42, scale: 0.64, opacity: 0.66 },
  { id: 'c7', icon: GLOBE_SPRITE_IDS.cloud1, lng: 146, lat: 10, speedLng: -0.38, scale: 0.68, opacity: 0.7 },
  { id: 'c8', icon: GLOBE_SPRITE_IDS.cloud2, lng: -130, lat: 6, speedLng: -0.45, scale: 0.74, opacity: 0.72 },
  { id: 'c9', icon: GLOBE_SPRITE_IDS.cloud1, lng: -40, lat: 8, speedLng: -0.4, scale: 0.66, opacity: 0.68 },
  { id: 'c10', icon: GLOBE_SPRITE_IDS.cloud2, lng: 34, lat: -14, speedLng: -0.36, scale: 0.62, opacity: 0.64 },
  // Southern hemisphere westerlies drift eastward
  { id: 'c11', icon: GLOBE_SPRITE_IDS.cloud1, lng: 74, lat: -36, speedLng: 0.58, scale: 0.76, opacity: 0.72 },
  { id: 'c12', icon: GLOBE_SPRITE_IDS.cloud2, lng: 148, lat: -40, speedLng: 0.54, scale: 0.72, opacity: 0.68 },
  { id: 'c13', icon: GLOBE_SPRITE_IDS.cloud1, lng: -112, lat: -34, speedLng: 0.6, scale: 0.78, opacity: 0.74 },
  { id: 'c14', icon: GLOBE_SPRITE_IDS.cloud2, lng: -18, lat: -38, speedLng: 0.56, scale: 0.7, opacity: 0.68 },
];

function wrapLng(lng: number): number {
  let wrapped = ((lng + 180) % 360 + 360) % 360 - 180;
  if (wrapped === -180) wrapped = 180;
  return wrapped;
}

function buildRoversGeoJson(tSec: number): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: ROVERS.map((r) => {
      const omega = (2 * Math.PI) / r.periodSec;
      const angle = tSec * omega + r.phase;
      const lng = r.loop
        ? wrapLng(r.lng + Math.sin(angle) * r.driftLng)
        : wrapLng(r.lng + tSec * r.driftLng);
      const lat = r.lat + Math.cos(angle * 1.4) * r.bobLat;
      const isSparkle = r.icon === GLOBE_SPRITE_IDS.sparkle;
      const scale = isSparkle ? r.scale * (0.65 + 0.45 * (0.5 + 0.5 * Math.sin(angle))) : r.scale;
      const opacity = isSparkle ? 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(angle)) : 0.96;
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [lng, lat] },
        properties: { icon: r.icon, scale, opacity },
      };
    }),
  };
}

function buildCloudsGeoJson(tSec: number): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: CLOUDS.map((c) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [wrapLng(c.lng + tSec * c.speedLng), c.lat],
      },
      properties: { icon: c.icon, scale: c.scale, opacity: c.opacity },
    })),
  };
}

type Props = {
  mapVariant: MapVariant;
  weatherLayer: WeatherLayer;
  currentZoom: number;
  selectedCountry: string | null;
  /** Ambient animations (off on `low` graphics tier per ui-rules.md 9.5). */
  ambient?: boolean;
};

/**
 * Registers all custom globe surface textures & living-world sprites on the MapLibre map,
 * and renders animated drifting storybook clouds, ocean creatures, sailboats, hot-air balloons,
 * and illustrated atlas charms directly in WebGL on the 3D globe.
 */
export default function LivingGlobeLayer({
  mapVariant,
  weatherLayer,
  currentZoom,
  selectedCountry,
  ambient = true,
}: Props) {
  const { current: mapRef } = useMap();
  const elapsedRef = useRef(0);

  // Register custom biome patterns and living sprites on mount and across style switches.
  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    let reg = registerGlobeImages(map);
    const onMissing = (e: MapStyleImageMissingEvent) => reg.handleMissing(e.id);
    const onStyleLoad = () => {
      reg.cancel();
      reg = registerGlobeImages(map);
    };
    map.on('styleimagemissing', onMissing);
    map.on('style.load', onStyleLoad);
    return () => {
      reg.cancel();
      map.off('styleimagemissing', onMissing);
      map.off('style.load', onStyleLoad);
    };
  }, [mapRef]);

  const showAtlas = mapVariant === 'cartoon' || mapVariant === 'pixel';
  const showRovers = ambient && mapVariant !== 'dark' && mapVariant !== 'streets';
  const showClouds = ambient && mapVariant !== 'dark' && weatherLayer !== 'clouds';
  const shouldAnimate =
    (showRovers || showClouds) &&
    !selectedCountry &&
    currentZoom < 5.2;

  const initialRovers = useMemo(() => buildRoversGeoJson(0), []);
  const initialClouds = useMemo(() => buildCloudsGeoJson(0), []);

  // Gentle 24fps WebGL source animation loop — strictly respects prefers-reduced-motion & hidden tabs.
  useEffect(() => {
    if (!shouldAnimate) return;
    const map = mapRef?.getMap();
    if (!map) return;

    const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq?.matches) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastDraw = 0;

    const step = (ts: number) => {
      rafId = window.requestAnimationFrame(step);
      if (document.hidden || mq?.matches) {
        lastTs = ts;
        return;
      }
      if (ts - lastDraw < 42) return; // ~24fps: super smooth for slow globe motion, minimal CPU
      const dt = Math.min((ts - lastTs) / 1000, 0.25);
      lastTs = ts;
      lastDraw = ts;
      elapsedRef.current += dt;

      if (showRovers) {
        const src = map.getSource(ROVERS_SOURCE_ID) as GeoJSONSource | undefined;
        src?.setData(buildRoversGeoJson(elapsedRef.current));
      }
      if (showClouds) {
        const src = map.getSource(CLOUDS_SOURCE_ID) as GeoJSONSource | undefined;
        src?.setData(buildCloudsGeoJson(elapsedRef.current));
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [mapRef, shouldAnimate, showRovers, showClouds]);

  return (
    <>
      {/* Illustrated static storybook atlas stamps (compass roses, polar penguins, Sahara camels). */}
      <Source id={ATLAS_SOURCE_ID} type="geojson" data={STATIC_ATLAS_FEATURES}>
        <Layer
          id="custom-living-atlas"
          beforeId="countries-hover-fill"
          type="symbol"
          maxzoom={5.2}
          layout={{
            visibility: showAtlas ? 'visible' : 'none',
            'icon-image': ['get', 'icon'],
            'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['*', ['get', 'scale'], 0.72], 3.2, ['get', 'scale'], 5, ['*', ['get', 'scale'], 0.9]],
            'icon-allow-overlap': false,
            'icon-ignore-placement': false,
            'icon-padding': 6,
          }}
          paint={{
            'icon-opacity': ['interpolate', ['linear'], ['zoom'], 0.8, 0.92, 4.0, 0.88, 5.0, 0],
          }}
        />
      </Source>

      {/* Living ocean & sky explorers (whales, sailboats, dolphins, hot-air balloons, sunlit glints). */}
      <Source id={ROVERS_SOURCE_ID} type="geojson" data={initialRovers}>
        <Layer
          id="custom-living-rovers"
          beforeId="countries-hover-fill"
          type="symbol"
          maxzoom={5.2}
          layout={{
            visibility: showRovers ? 'visible' : 'none',
            'icon-image': ['get', 'icon'],
            'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['*', ['get', 'scale'], 0.76], 3.2, ['get', 'scale'], 4.8, ['*', ['get', 'scale'], 0.95]],
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
          }}
          paint={{
            'icon-opacity': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0.8,
              ['get', 'opacity'],
              3.8,
              ['get', 'opacity'],
              4.9,
              0,
            ],
          }}
        />
      </Source>

      {/* Soft drifting fluffy storybook cumulus clouds cruising gently around the globe. */}
      <Source id={CLOUDS_SOURCE_ID} type="geojson" data={initialClouds}>
        <Layer
          id="custom-living-clouds"
          beforeId="countries-hover-fill"
          type="symbol"
          maxzoom={5.0}
          layout={{
            visibility: showClouds ? 'visible' : 'none',
            'icon-image': ['get', 'icon'],
            'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['*', ['get', 'scale'], 0.75], 3.0, ['get', 'scale'], 4.6, ['*', ['get', 'scale'], 1.15]],
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
          }}
          paint={{
            'icon-opacity': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0.8,
              ['get', 'opacity'],
              3.4,
              ['*', ['get', 'opacity'], 0.8],
              4.6,
              0,
            ],
          }}
        />
      </Source>
    </>
  );
}
