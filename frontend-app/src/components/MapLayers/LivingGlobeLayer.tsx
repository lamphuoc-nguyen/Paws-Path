import { useEffect, useMemo, useRef } from 'react';
import { Layer, Source, useMap } from 'react-map-gl/maplibre';
import type { GeoJSONSource, MapStyleImageMissingEvent } from 'maplibre-gl';

import { GLOBE_SPRITE_IDS, registerGlobeImages } from '../../config/globeTextures';
import { INTERACTIVE_COUNTRIES } from '../../config/mapConfig';
import { useGamePrefs } from '../../utils/gamePrefs';
import type { MapVariant } from '../HUD/StyleSwitcher';
import type { WeatherLayer } from '../../hooks/useWeather';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ATLAS_SOURCE_ID = 'custom-living-atlas-src';
const ROVERS_SOURCE_ID = 'custom-living-rovers-src';
export const LIVING_ROVERS_LAYER_ID = 'custom-living-rovers';
export type LivingCritterKind = 'whale' | 'sailboat' | 'dolphin' | 'balloon';
const CLOUDS_SOURCE_ID = 'custom-living-clouds-src';
const FLIGHT_ARC_SOURCE_ID = 'custom-living-flight-arc-src';
const FLIGHT_PLANE_SOURCE_ID = 'custom-living-flight-plane-src';

interface RoverSpec {
  id: string;
  icon: string;
  lng: number;
  lat: number;
  driftLng: number;
  bobLat: number;
  periodSec: number;
  phase: number;
  scale: number;
  loop?: boolean;
}

interface CloudSpec {
  id: string;
  icon: string;
  lng: number;
  lat: number;
  speedLng: number;
  scale: number;
  opacity: number;
}

type LngLat = [number, number];

/** Scenic fallback boarding-pass flight legs when fewer than 2 countries are explored. */
const SCENIC_FLIGHT_PAIRS: ReadonlyArray<[string, string]> = [
  ['VN', 'JP'],
  ['IN', 'VN'],
  ['VN', 'ID'],
  ['JP', 'KR'],
  ['TH', 'IN'],
  ['VN', 'FR'],
  ['FR', 'GB'],
  ['KR', 'VN'],
];

const FLIGHT_CYCLE_SEC = 11.5;

const EMPTY_FC: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };

/** Static storybook atlas accents placed in wide open ocean basins & broad natural regions. */
const STATIC_ATLAS_FEATURES: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [76, -24] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.72 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-142, -16] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.74 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-28, -22] }, properties: { icon: GLOBE_SPRITE_IDS.compass, scale: 0.68 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [68, -71] }, properties: { icon: GLOBE_SPRITE_IDS.penguin, scale: 0.52 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-48, -73] }, properties: { icon: GLOBE_SPRITE_IDS.penguin, scale: 0.52 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [6, 23] }, properties: { icon: GLOBE_SPRITE_IDS.camel, scale: 0.48 } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [50, 20] }, properties: { icon: GLOBE_SPRITE_IDS.camel, scale: 0.44 } },
  ],
};

/** Living ocean & sky explorers that gently cruise and bob across the 3D globe. */
const ROVERS: readonly RoverSpec[] = [
  { id: 'whale-indian', icon: GLOBE_SPRITE_IDS.whale, lng: 82, lat: -10, driftLng: 4.5, bobLat: 1.6, periodSec: 28, phase: 0.2, scale: 0.54, loop: true },
  { id: 'whale-pacific', icon: GLOBE_SPRITE_IDS.whale, lng: 158, lat: 14, driftLng: 6.0, bobLat: 1.8, periodSec: 34, phase: 1.9, scale: 0.56, loop: true },
  { id: 'whale-atlantic', icon: GLOBE_SPRITE_IDS.whale, lng: -34, lat: 24, driftLng: 5.5, bobLat: 1.5, periodSec: 32, phase: 3.7, scale: 0.52, loop: true },

  { id: 'boat-east-sea', icon: GLOBE_SPRITE_IDS.sailboat, lng: 116, lat: 8, driftLng: 2.8, bobLat: 1.2, periodSec: 22, phase: 0.8, scale: 0.46, loop: true },
  { id: 'boat-arabian', icon: GLOBE_SPRITE_IDS.sailboat, lng: 64, lat: 10, driftLng: 3.8, bobLat: 1.4, periodSec: 26, phase: 2.5, scale: 0.48, loop: true },
  { id: 'boat-coral', icon: GLOBE_SPRITE_IDS.sailboat, lng: 156, lat: -18, driftLng: 4.2, bobLat: 1.3, periodSec: 25, phase: 4.1, scale: 0.48, loop: true },
  { id: 'boat-atlantic', icon: GLOBE_SPRITE_IDS.sailboat, lng: -44, lat: 36, driftLng: 4.8, bobLat: 1.4, periodSec: 29, phase: 5.2, scale: 0.46, loop: true },

  { id: 'dolphin-bay', icon: GLOBE_SPRITE_IDS.dolphin, lng: 90, lat: 6, driftLng: 2.6, bobLat: 1.1, periodSec: 18, phase: 1.1, scale: 0.42, loop: true },
  { id: 'dolphin-phil', icon: GLOBE_SPRITE_IDS.dolphin, lng: 134, lat: 18, driftLng: 3.4, bobLat: 1.2, periodSec: 20, phase: 3.3, scale: 0.44, loop: true },
  { id: 'dolphin-carib', icon: GLOBE_SPRITE_IDS.dolphin, lng: -74, lat: 16, driftLng: 3.2, bobLat: 1.0, periodSec: 19, phase: 4.9, scale: 0.42, loop: true },

  { id: 'balloon-asia', icon: GLOBE_SPRITE_IDS.balloon, lng: 96, lat: 32, driftLng: 3.5, bobLat: 2.0, periodSec: 26, phase: 0.4, scale: 0.48, loop: true },
  { id: 'balloon-europe', icon: GLOBE_SPRITE_IDS.balloon, lng: 14, lat: 48, driftLng: 3.2, bobLat: 1.6, periodSec: 24, phase: 2.1, scale: 0.46, loop: true },
  { id: 'balloon-africa', icon: GLOBE_SPRITE_IDS.balloon, lng: 24, lat: -8, driftLng: 3.6, bobLat: 1.8, periodSec: 28, phase: 3.8, scale: 0.48, loop: true },
  { id: 'balloon-sa', icon: GLOBE_SPRITE_IDS.balloon, lng: -60, lat: -14, driftLng: 3.8, bobLat: 2.0, periodSec: 30, phase: 5.4, scale: 0.48, loop: true },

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
  { id: 'c6', icon: GLOBE_SPRITE_IDS.cloud2, lng: 88, lat: -2, speedLng: -0.42, scale: 0.64, opacity: 0.66 },
  { id: 'c7', icon: GLOBE_SPRITE_IDS.cloud1, lng: 146, lat: 10, speedLng: -0.38, scale: 0.68, opacity: 0.7 },
  { id: 'c8', icon: GLOBE_SPRITE_IDS.cloud2, lng: -130, lat: 6, speedLng: -0.45, scale: 0.74, opacity: 0.72 },
  { id: 'c9', icon: GLOBE_SPRITE_IDS.cloud1, lng: -40, lat: 8, speedLng: -0.4, scale: 0.66, opacity: 0.68 },
  { id: 'c10', icon: GLOBE_SPRITE_IDS.cloud2, lng: 34, lat: -14, speedLng: -0.36, scale: 0.62, opacity: 0.64 },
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

/** Spherical linear interpolation (great-circle arc) between two lng/lat points. */
function buildGreatCircle(from: LngLat, to: LngLat, steps = 36): LngLat[] {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;

  const lon1 = from[0] * toRad;
  const lat1 = from[1] * toRad;
  const lon2 = to[0] * toRad;
  const lat2 = to[1] * toRad;

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);

  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: LngLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (sinOmega < 1e-4) {
      pts.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
    } else {
      const a = Math.sin((1 - t) * omega) / sinOmega;
      const b = Math.sin(t * omega) / sinOmega;
      const x = a * x1 + b * x2;
      const y = a * y1 + b * y2;
      const z = a * z1 + b * z2;
      pts.push([Math.atan2(y, x) * toDeg, Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg]);
    }
  }
  return pts;
}

/** Compass bearing (0° = North, clockwise) from point `a` to point `b`. */
function bearingBetween(a: LngLat, b: LngLat): number {
  const toRad = Math.PI / 180;
  const lat1 = a[1] * toRad;
  const lat2 = b[1] * toRad;
  const dLon = (b[0] - a[0]) * toRad;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function buildFlightLegData(routes: readonly LngLat[][], tSec: number): {
  arc: GeoJSON.FeatureCollection;
  plane: GeoJSON.FeatureCollection<GeoJSON.Point>;
} {
  if (routes.length === 0) return { arc: EMPTY_FC, plane: EMPTY_FC as GeoJSON.FeatureCollection<GeoJSON.Point> };

  const legIdx = Math.floor(tSec / FLIGHT_CYCLE_SEC) % routes.length;
  const phase = (tSec % FLIGHT_CYCLE_SEC) / FLIGHT_CYCLE_SEC; // 0..1
  const pts = routes[legIdx];

  // 0..0.72: plane flies from start to destination; 0.72..0.88: warm hold + arrival sparkle; 0.88..1: fade out.
  const rawFlight = Math.min(1, phase / 0.72);
  const eased = rawFlight < 0.5
    ? 2 * rawFlight * rawFlight
    : 1 - Math.pow(-2 * rawFlight + 2, 2) / 2;

  const opacity = phase < 0.08
    ? phase / 0.08
    : phase > 0.86
      ? Math.max(0, (1 - phase) / 0.14)
      : 1;

  const maxIdx = pts.length - 1;
  const exactIdx = eased * maxIdx;
  const idx = Math.min(maxIdx - 1, Math.floor(exactIdx));
  const frac = exactIdx - idx;
  const cur: LngLat = [
    pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * frac,
    pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * frac,
  ];
  const trail = [...pts.slice(0, idx + 1), cur];
  const bearing = bearingBetween(pts[idx], pts[Math.min(maxIdx, idx + 1)]);

  const arc: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: trail.length >= 2
      ? [
          {
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: trail },
            properties: { opacity },
          },
        ]
      : [],
  };

  const planeFeatures: GeoJSON.Feature<GeoJSON.Point>[] = [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: cur },
      properties: {
        icon: GLOBE_SPRITE_IDS.plane,
        bearing,
        scale: 0.44,
        opacity,
      },
    },
  ];

  // Arrival golden sparkle burst when plane reaches destination
  if (phase >= 0.7 && phase <= 0.94) {
    const pulse = Math.sin(((phase - 0.7) / 0.24) * Math.PI);
    planeFeatures.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: pts[maxIdx] },
      properties: {
        icon: GLOBE_SPRITE_IDS.sparkle,
        bearing: 0,
        scale: 0.4 + pulse * 0.45,
        opacity: pulse * 0.95,
      },
    });
  }

  return {
    arc,
    plane: { type: 'FeatureCollection', features: planeFeatures },
  };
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
      const kind: LivingCritterKind | '' =
        r.icon === GLOBE_SPRITE_IDS.whale
          ? 'whale'
          : r.icon === GLOBE_SPRITE_IDS.sailboat
            ? 'sailboat'
            : r.icon === GLOBE_SPRITE_IDS.dolphin
              ? 'dolphin'
              : r.icon === GLOBE_SPRITE_IDS.balloon
                ? 'balloon'
                : '';
      const scale = isSparkle ? r.scale * (0.65 + 0.45 * (0.5 + 0.5 * Math.sin(angle))) : r.scale;
      const opacity = isSparkle ? 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(angle)) : 0.96;
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [lng, lat] },
        properties: { icon: r.icon, kind, scale, opacity },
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
  /** Explored country ISO codes used to draw personalized boarding-pass flight arcs. */
  exploredIsos?: readonly string[];
  /** Ambient animations (off on `low` graphics tier per ui-rules.md 9.5). */
  ambient?: boolean;
};

/**
 * Registers all custom globe surface textures & living-world sprites on the MapLibre map,
 * and renders animated drifting storybook clouds, boarding-pass great-circle flight arcs,
 * ocean creatures, sailboats, hot-air balloons, and illustrated atlas charms in WebGL.
 */
export default function LivingGlobeLayer({
  mapVariant,
  weatherLayer,
  currentZoom,
  selectedCountry,
  exploredIsos = [],
  ambient = true,
}: Props) {
  const { current: mapRef } = useMap();
  const { lessonMotion } = useGamePrefs();
  const allowMotion = lessonMotion || !prefersReduced();
  const elapsedRef = useRef(0);
  const exploredKey = exploredIsos.join(',');

  // Build personalized flight legs between the player's explored countries (with scenic fallbacks).
  const flightRoutes = useMemo<LngLat[][]>(() => {
    const validExplored = exploredKey
      .split(',')
      .filter(Boolean)
      .map((iso) => INTERACTIVE_COUNTRIES[iso]?.coordinates)
      .filter((coords): coords is LngLat => Array.isArray(coords));

    const pairs: Array<[LngLat, LngLat]> = [];
    if (validExplored.length >= 2) {
      for (let i = 0; i < Math.min(validExplored.length, 6); i++) {
        const a = validExplored[i];
        const b = validExplored[(i + 1) % validExplored.length];
        if (Math.abs(a[0] - b[0]) > 4 || Math.abs(a[1] - b[1]) > 4) {
          pairs.push([a, b]);
        }
      }
    }
    if (pairs.length < 3) {
      for (const [isoA, isoB] of SCENIC_FLIGHT_PAIRS) {
        const a = INTERACTIVE_COUNTRIES[isoA]?.coordinates;
        const b = INTERACTIVE_COUNTRIES[isoB]?.coordinates;
        if (a && b) pairs.push([a, b]);
      }
    }
    return pairs.map(([a, b]) => buildGreatCircle(a, b, 36));
  }, [exploredKey]);

  // Register only the active variant's textures & living sprites (lazy-loads others on switch).
  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    let reg = registerGlobeImages(map, mapVariant);
    const onMissing = (e: MapStyleImageMissingEvent) => reg.handleMissing(e.id);
    const onStyleLoad = () => {
      reg.cancel();
      reg = registerGlobeImages(map, mapVariant);
    };
    map.on('styleimagemissing', onMissing);
    map.on('style.load', onStyleLoad);
    return () => {
      reg.cancel();
      map.off('styleimagemissing', onMissing);
      map.off('style.load', onStyleLoad);
    };
  }, [mapRef, mapVariant]);

  const showAtlas = mapVariant === 'cartoon' || mapVariant === 'pixel';
  const showRovers = ambient && mapVariant !== 'dark' && mapVariant !== 'streets';
  const showClouds = ambient && mapVariant !== 'dark' && weatherLayer !== 'clouds';
  const showFlights = ambient && mapVariant !== 'dark' && !selectedCountry;
  const shouldAnimate =
    (showRovers || showClouds || showFlights) &&
    !selectedCountry &&
    currentZoom < 5.2;

  const initialRovers = useMemo(() => buildRoversGeoJson(0), []);
  const initialClouds = useMemo(() => buildCloudsGeoJson(0), []);
  const initialFlight = useMemo(() => buildFlightLegData(flightRoutes, 3.2), [flightRoutes]);

  // Staggered WebGL source animation loop — cuts MapLibre GeoJSON worker traffic by ~65% and
  // pauses updates while the user is actively dragging/zooming so camera interaction stays locked at 60fps.
  useEffect(() => {
    if (!shouldAnimate || !allowMotion) return;
    const map = mapRef?.getMap();
    if (!map) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastFlightTs = 0;
    let lastRoverTs = 0;
    let lastCloudTs = 0;

    const step = (ts: number) => {
      rafId = window.requestAnimationFrame(step);
      if (document.hidden || map.isMoving() || map.isZooming()) {
        lastTs = ts;
        return;
      }

      const dt = Math.min((ts - lastTs) / 1000, 0.25);
      lastTs = ts;
      elapsedRef.current += dt;

      // Update at most one slow layer per frame (staggered cadence) to prevent worker spikes.
      if (showFlights && ts - lastFlightTs >= 55) {
        lastFlightTs = ts;
        const { arc, plane } = buildFlightLegData(flightRoutes, elapsedRef.current);
        (map.getSource(FLIGHT_ARC_SOURCE_ID) as GeoJSONSource | undefined)?.setData(arc);
        (map.getSource(FLIGHT_PLANE_SOURCE_ID) as GeoJSONSource | undefined)?.setData(plane);
        return;
      }
      if (showRovers && ts - lastRoverTs >= 85) {
        lastRoverTs = ts;
        (map.getSource(ROVERS_SOURCE_ID) as GeoJSONSource | undefined)?.setData(
          buildRoversGeoJson(elapsedRef.current),
        );
        return;
      }
      if (showClouds && ts - lastCloudTs >= 130) {
        lastCloudTs = ts;
        (map.getSource(CLOUDS_SOURCE_ID) as GeoJSONSource | undefined)?.setData(
          buildCloudsGeoJson(elapsedRef.current),
        );
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [mapRef, shouldAnimate, allowMotion, showRovers, showClouds, showFlights, flightRoutes]);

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

      {/* Boarding-pass dashed golden flight arcs connecting explored countries across the 3D sphere. */}
      <Source id={FLIGHT_ARC_SOURCE_ID} type="geojson" data={initialFlight.arc}>
        <Layer
          id="custom-living-flight-glow"
          beforeId="countries-hover-fill"
          type="line"
          maxzoom={5.0}
          layout={{
            visibility: showFlights ? 'visible' : 'none',
            'line-cap': 'round',
            'line-join': 'round',
          }}
          paint={{
            'line-color': '#f59e0b',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1, 5.5, 4, 8],
            'line-blur': 4,
            'line-opacity': ['interpolate', ['linear'], ['zoom'], 0.8, ['*', ['get', 'opacity'], 0.45], 3.8, ['*', ['get', 'opacity'], 0.4], 4.8, 0],
          }}
        />
        <Layer
          id="custom-living-flight-dash"
          beforeId="countries-hover-fill"
          type="line"
          maxzoom={5.0}
          layout={{
            visibility: showFlights ? 'visible' : 'none',
            'line-cap': 'round',
            'line-join': 'round',
          }}
          paint={{
            'line-color': '#fef3c7',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2.2, 4, 3.2],
            'line-dasharray': [2.2, 2.2],
            'line-opacity': ['interpolate', ['linear'], ['zoom'], 0.8, ['*', ['get', 'opacity'], 0.95], 3.8, ['*', ['get', 'opacity'], 0.88], 4.8, 0],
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

      {/* Red storybook explorer biplane flying at the tip of the active boarding-pass route. */}
      <Source id={FLIGHT_PLANE_SOURCE_ID} type="geojson" data={initialFlight.plane}>
        <Layer
          id="custom-living-flight-plane"
          beforeId="countries-hover-fill"
          type="symbol"
          maxzoom={5.0}
          layout={{
            visibility: showFlights ? 'visible' : 'none',
            'icon-image': ['get', 'icon'],
            'icon-rotate': ['get', 'bearing'],
            'icon-rotation-alignment': 'map',
            'icon-pitch-alignment': 'map',
            'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['*', ['get', 'scale'], 0.78], 3.2, ['get', 'scale'], 4.8, ['*', ['get', 'scale'], 0.96]],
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
              4.8,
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
