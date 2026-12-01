import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { MapEvent, MapRef } from 'react-map-gl/maplibre';
import type { Map as MaplibreMap, MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
// Type only: the MapTiler SDK and weather layers load on demand (utils/maptilerWeather.ts).
import type { Map as MaptilerMap } from '@maptiler/sdk';

import { MAPTILER_KEY } from '../config/maptiler';
import { maptilerSessionId } from '../utils/maptilerWeather';
import { applyGlobeProjection, enhanceMapVariantStyle, hideDisputedNames } from '../utils/mapStyle';
import { getOptimalGraphicsTier, GRAPHICS_STORAGE_KEY } from '../utils/mapHelpers';
import { PIXEL_RATIO } from '../config/kidStyles';
import type { GraphicsTier } from './useWeather';
import type { useWeatherMarks } from './useWeatherMarks';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

/**
 * Sets up the globe map once it loads (globe projection, disputed-name filter, MapTiler SDK
 * polyfills for the weather layers) and keeps it in step with the graphics tier and map style.
 * Returns the map's `onLoad` handler and the raw map for the weather hooks.
 */
export function useGlobeMapSetup(mapRef: RefObject<MapRef | null>, mapVariant: MapVariant, mapStyle: unknown) {
  // ── Graphics Tier: lazy init reads localStorage / hardware once ─────────────
  const [graphicsTier, setGraphicsTier] = useState<GraphicsTier>(getOptimalGraphicsTier);

  // Ref mirrors so applyGlobe (closed inside handleMapLoad) always read the
  // current tier and variant without being part of the closure's capture list.
  const graphicsTierRef = useRef<GraphicsTier>(graphicsTier);
  useEffect(() => {
    graphicsTierRef.current = graphicsTier;
  }, [graphicsTier]);

  const mapVariantRef = useRef<MapVariant>(mapVariant);
  useEffect(() => {
    mapVariantRef.current = mapVariant;
  }, [mapVariant]);

  const handleGraphicsChange = useCallback((tier: GraphicsTier) => {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, tier);
    setGraphicsTier(tier);
  }, []);

  // ── Filter caching: cleared when the base style changes ─────────────────────
  const originalFiltersRef = useRef<Record<string, unknown>>({});
  useEffect(() => {
    originalFiltersRef.current = {};
  }, [mapVariant]);

  // Pixel globe: draw the map at a fraction of the screen resolution; CSS upscales it with
  // nearest-neighbour (.pixel-globe in index.css) so every map pixel becomes a chunky block.
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    map.setPixelRatio(mapVariant === 'pixel' ? PIXEL_RATIO : window.devicePixelRatio || 1);
  }, [mapRef, mapVariant, mapStyle]);

  // Ref to the @maptiler/sdk Map instance — required by weather layer onAdd()
  // because TileLayer.onAdd(map: MapSDK, ...) calls SDK-specific methods that
  // don't exist on a plain maplibre-gl Map instance.
  const sdkMapRef = useRef<MaptilerMap | null>(null);
  // The raw map, as state so the weather marks hook re-runs once the map exists.
  const [sdkMapForMarks, setSdkMapForMarks] = useState<Parameters<typeof useWeatherMarks>[0]>(null);

  // ── Map init ────────────────────────────────────────────────────────────────
  const handleMapLoad = (evt: MapEvent) => {
    const map = evt.target;

    // Re-use the maplibre-gl Map from react-map-gl and cast it to `MaptilerMap`
    // with `as unknown as MaptilerMap`. Because MaptilerMap extends
    // maplibre-gl.Map, all inherited methods are present. The only methods the
    // weather SDK's TileLayer actually uses at runtime (triggerRepaint,
    // getCanvas, on/off, isMoving, getZoom, getCenter, getBounds,
    // getProjection) are all inherited from maplibre-gl.Map, so the duck-type
    // cast works perfectly.
    const mlMap = mapRef.current!.getMap();
    console.log('[Map] Engine instantiated:', mlMap.constructor.name);

    // ── Polyfill MapTiler SDK methods for @maptiler/weather ──
    // react-map-gl uses raw maplibre-gl, but the weather SDK requires these MapTiler-specific methods.
    const sdkMap = mlMap as typeof mlMap & { getSdkConfig?: () => { apiKey: string }; getMaptilerSessionId?: () => unknown };
    if (typeof sdkMap.getSdkConfig !== 'function') {
      sdkMap.getSdkConfig = () => ({ apiKey: MAPTILER_KEY });
    }
    if (typeof sdkMap.getMaptilerSessionId !== 'function') {
      sdkMap.getMaptilerSessionId = () => maptilerSessionId();
    }

    sdkMapRef.current = mlMap as unknown as MaptilerMap;
    setSdkMapForMarks(mlMap as unknown as Parameters<typeof useWeatherMarks>[0]);

    const applyGlobe = () => {
      applyGlobeProjection(map, graphicsTierRef.current, mapVariantRef.current);
      enhanceMapVariantStyle(map, mapVariantRef.current);
    };
    const applyFilters = () => hideDisputedNames(map, originalFiltersRef.current);

    applyGlobe(); // first load
    applyFilters();

    // Explicitly listen to 'style.load' which only fires when a new base style is loaded,
    // avoiding the reactive 'styledata' loop that triggers on every paint property mutation.
    map.on('style.load', () => {
      applyGlobe();
      applyFilters();
    });

    // Native debug click listener to bypass React-Map-GL's interactiveLayerIds filter (development only).
    if (import.meta.env.DEV) map.on('click', (e: MapMouseEvent) => {
      console.log('\n--- 🛑 NATIVE MAP CLICK DEBUG ---');
      const features = map.queryRenderedFeatures(e.point);
      if (features.length === 0) {
        console.log('No features found at this point.');
      } else {
        features.forEach((f: MapGeoJSONFeature) => {
          console.log(`Layer: ${f.layer.id} (Type: ${f.layer.type})`);
          console.log('Props:', f.properties);
        });
      }
    });
  };

  // ── Re-apply projection when tier changes (map already loaded) ───────────────
  // The applyGlobe inside handleMapLoad fires on style.load, but when the user
  // toggles the tier at runtime we need to push the projection change immediately.
  //
  // IMPORTANT: use sdkMapRef.current (the raw maplibre-gl Map stored in
  // handleMapLoad) — NOT mapRef.current, which is the react-map-gl MapRef
  // wrapper and does NOT expose setProjection / setSky directly.
  useEffect(() => {
    const mlMap = sdkMapRef.current as unknown as MaplibreMap | null;
    if (!mlMap || !mlMap.isStyleLoaded()) return;
    applyGlobeProjection(mlMap, graphicsTier, mapVariant);
    enhanceMapVariantStyle(mlMap, mapVariant);
  }, [graphicsTier, mapVariant]);

  return { graphicsTier, handleGraphicsChange, sdkMapRef, sdkMapForMarks, handleMapLoad };
}
