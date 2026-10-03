import { useRef, useState, useEffect } from 'react';
import type { Map as MaptilerMap } from '@maptiler/sdk';
import type {
  TemperatureLayer,
  PrecipitationLayer,
  RadarLayer,
  WindLayer,
  ColorRamp,
} from '@maptiler/weather';
import { loadWeather, type WeatherModule } from '../utils/maptilerWeather';
import { useCityTemperatures, type CityLabelCollection, EMPTY_LABELS } from './useCityTemperatures';

// ─── Shared types (re-exported so HUD components can import from here) ─────────
export type GraphicsTier = 'low' | 'medium' | 'high';
export type WeatherLayer = 'none' | 'clouds' | 'precipitation' | 'temp' | 'wind';
export type WeatherStatus = 'idle' | 'loading' | 'ok' | 'error';

// ─── Custom Color Ramps ────────────────────────────────────────────────────────
// Built on first use: @maptiler/weather is only downloaded once a weather layer is turned on.
let ramps: { windyStyle: ColorRamp; whiteParticles: ColorRamp } | null = null;

function getRamps(weather: WeatherModule) {
  ramps ??= {
    windyStyle: new weather.ColorRamp({
      stops: [
        { value: -20, color: [49, 54, 149, 255] },
        { value: -10, color: [69, 117, 180, 255] },
        { value: 0, color: [116, 173, 209, 255] },
        { value: 10, color: [171, 217, 233, 255] },
        { value: 20, color: [253, 174, 97, 255] },
        { value: 28, color: [244, 109, 67, 255] },
        { value: 35, color: [215, 48, 39, 255] },
        { value: 45, color: [165, 0, 38, 255] }
      ]
    }),
    whiteParticles: new weather.ColorRamp({
      stops: [
        { value: 0, color: [255, 255, 255, 70] },   // Lowered alpha for softer particles
        { value: 100, color: [255, 255, 255, 70] }
      ]
    }),
  };
  return ramps;
}


function toggleMapClutter(mlMap: any, isWeatherActive: boolean, weatherLayer: string) {
  const styleLayers = mlMap.getStyle()?.layers ?? [];

  for (const layer of styleLayers) {
    if (layer.id.toLowerCase().includes('water') || layer.id.toLowerCase().includes('ocean')) {
      try {
        if (layer.type === 'fill') {
          mlMap.setPaintProperty(layer.id, 'fill-opacity', isWeatherActive ? 0 : 1);
        } else if (layer.type === 'line') {
          mlMap.setPaintProperty(layer.id, 'line-opacity', isWeatherActive ? 0 : 1);
        } else if (layer.type === 'background') {
          mlMap.setPaintProperty(layer.id, 'background-opacity', isWeatherActive ? 0 : 1);
        }
      } catch (e) {
        console.warn('[Weather] Could not toggle water transparency', e);
      }
    }

    const lowerId = layer.id.toLowerCase();
    const isMacro = lowerId.includes('country') || lowerId.includes('continent') ||
      lowerId.includes('state') || lowerId.includes('province');
    const isCity = lowerId.includes('city') || lowerId.includes('town') ||
      lowerId.includes('village') || lowerId.includes('suburb');

    // Our own landmark pins stay visible: they are game content, not basemap clutter.
    if (layer.type === 'symbol' && layer.id !== 'city-weather-labels' && !layer.id.startsWith('landmarks')) {
      if (isMacro) {
        try {
          mlMap.setLayoutProperty(layer.id, 'visibility', 'visible');
          mlMap.setPaintProperty(layer.id, 'text-opacity', 1);
        } catch (e) { }
      } else if (isCity) {
        try {
          mlMap.setLayoutProperty(layer.id, 'visibility', 'visible');
          mlMap.setPaintProperty(layer.id, 'text-opacity', weatherLayer === 'temp' ? 0 : 1);
        } catch (e) { }
      } else {
        try {
          mlMap.setLayoutProperty(layer.id, 'visibility', isWeatherActive ? 'none' : 'visible');
        } catch (e) { }
      }
    }
  }
}

export function useWeather(
  sdkMapRef: React.RefObject<MaptilerMap | null>,
  weatherLayer: WeatherLayer,
  showWindOverlay: boolean,
  graphicsTier: GraphicsTier,
  legendCanvasRef: React.RefObject<HTMLDivElement | null>,
): { weatherStatus: WeatherStatus; cityWeatherLabels: CityLabelCollection } {
  const [weatherStatus, setWeatherStatus] = useState<WeatherStatus>('idle');
  // The weather SDK, loaded the first time a weather layer is chosen.
  const [weatherMod, setWeatherMod] = useState<WeatherModule | null>(null);
  useEffect(() => {
    if (weatherLayer === 'none' || weatherMod) return;
    let cancelled = false;
    loadWeather()
      .then((mod) => !cancelled && setWeatherMod(mod))
      .catch((e) => {
        console.error('[Weather] Could not load the weather SDK:', e);
        if (!cancelled) setWeatherStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [weatherLayer, weatherMod]);
  const { cityWeatherLabels, setCityWeatherLabels, sampleCityTemperatures } = useCityTemperatures();

  const activeBaseLayerId = useRef<string | null>(null);
  const activeBaseLayerInst = useRef<any | null>(null);
  const activeWindLayerId = useRef<string | null>(null);
  const activeWindLayerInst = useRef<any | null>(null);
  const attachTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onMoveEndRef = useRef<(() => void) | null>(null);
  const manageWindVisibilityRef = useRef<(() => void) | null>(null);
  const onSourceDataRef = useRef<((e: any) => void) | null>(null);
  const onErrorRef = useRef<((e: any) => void) | null>(null);
  const renderWeatherTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sdkMap = sdkMapRef.current;
    if (!sdkMap) return;

    const mlMap = sdkMap as unknown as {
      telemetry?: any;
      isStyleLoaded(): boolean;
      getLayer(id: string): unknown;
      addLayer(layer: unknown, beforeId?: string): void;
      removeLayer(id: string): void;
      moveLayer(id: string, beforeId?: string): void;
      getStyle(): { layers: Array<{ id: string; type: string; layout?: Record<string, unknown> }> };
      setPaintProperty(layerId: string, name: string, value: unknown): void;
      setLayoutProperty(layerId: string, name: string, value: unknown): void;
      getZoom(): number;
      queryRenderedFeatures(geometry?: unknown, options?: { layers?: string[] }): Array<{
        geometry: { type: string; coordinates: number[] };
        properties: Record<string, unknown> | null;
      }>;
      on(event: string, fn: (e?: any) => void): void;
      once(event: string, fn: () => void): void;
      off(event: string, fn: (e?: any) => void): void;
    };

    if (!mlMap.telemetry) {
      mlMap.telemetry = { registerModule: () => {} };
    }

    // Polyfill MapTiler SDK's isGlobeProjection for raw MapLibre GL JS
    if (typeof (mlMap as any).isGlobeProjection !== 'function') {
      (mlMap as any).isGlobeProjection = () => {
        try {
          const proj = (mlMap as any).getProjection();
          return proj?.type === 'globe' || proj?.name === 'globe';
        } catch {
          return false;
        }
      };
    }

    const renderWeather = () => {
      const isOverlay = weatherLayer === 'temp' || weatherLayer === 'precipitation';

      const manageWindVisibility = () => {
        if (!activeWindLayerId.current || !mlMap.getLayer(activeWindLayerId.current)) return;

        // CRITICAL FIX: Only hide on zoom-out if it's the particle overlay.
        // If it's the standalone Wind map, keep the colors and map visible globally!
        if (!isOverlay) {
          mlMap.setLayoutProperty(activeWindLayerId.current, 'visibility', 'visible');
          return;
        }

        const currentZoom = mlMap.getZoom();
        // Adjust this threshold (e.g., 4.5) to match exactly when you want particles to appear
        const visibility = currentZoom >= 4.5 ? 'visible' : 'none';

        try {
          mlMap.setLayoutProperty(activeWindLayerId.current, 'visibility', visibility);
        } catch (e) {
          console.warn('[Weather] Failed to update wind visibility:', e);
        }
      };
      manageWindVisibilityRef.current = manageWindVisibility;

      if (!mlMap.isStyleLoaded()) {
        if (attachTimeoutRef.current) return;
        let pollAttempts = 0;
        const poll = () => {
          pollAttempts++;
          if (mlMap.isStyleLoaded()) {
            attachTimeoutRef.current = null;
            renderWeather();
          } else if (pollAttempts < 30) {
            attachTimeoutRef.current = setTimeout(poll, 100);
          } else {
            attachTimeoutRef.current = null;
            // Slow style switch (e.g. to the dark basemap while globe tiles stream in):
            // retry once the map has settled instead of giving up with no layer.
            mlMap.once('idle', onStyleData);
          }
        };
        attachTimeoutRef.current = setTimeout(poll, 100);
        return;
      }

      const isWeatherActive = weatherLayer !== 'none';
      toggleMapClutter(mlMap, isWeatherActive, weatherLayer);

      if (attachTimeoutRef.current) {
        clearTimeout(attachTimeoutRef.current);
        attachTimeoutRef.current = null;
      }

      const attemptAttach = () => {
        // Infinite loop guard: if our managed layers exist, styledata just fired from our own addLayer
        const hasBase = activeBaseLayerId.current && mlMap.getLayer(activeBaseLayerId.current);
        const hasWind = activeWindLayerId.current && mlMap.getLayer(activeWindLayerId.current);
        if (hasBase || hasWind) return;

        // Tear down any previous layers still lingering
        if (activeBaseLayerId.current) {
          try {
            if (activeBaseLayerInst.current) {
              if (typeof activeBaseLayerInst.current.animateByFactor === 'function') activeBaseLayerInst.current.animateByFactor(0);
              if (typeof activeBaseLayerInst.current.destroy === 'function') activeBaseLayerInst.current.destroy();
            }
            if (mlMap.getLayer(activeBaseLayerId.current)) {
              mlMap.removeLayer(activeBaseLayerId.current);
            }
          } catch (e) {
            console.warn('[Weather] removeLayer failed:', e);
          }
          activeBaseLayerId.current = null;
          activeBaseLayerInst.current = null;
        }

        if (manageWindVisibilityRef.current) {
          mlMap.off('zoom', manageWindVisibilityRef.current);
        }

        if (activeWindLayerId.current) {
          try {
            if (activeWindLayerInst.current) {
              if (typeof activeWindLayerInst.current.animateByFactor === 'function') activeWindLayerInst.current.animateByFactor(0);
              if (typeof activeWindLayerInst.current.destroy === 'function') activeWindLayerInst.current.destroy();
            }
            if (mlMap.getLayer(activeWindLayerId.current)) {
              mlMap.removeLayer(activeWindLayerId.current);
            }
          } catch (e) {
            console.warn('[Weather] removeLayer failed:', e);
          }
          activeWindLayerId.current = null;
          activeWindLayerInst.current = null;
        }

        if (weatherLayer === 'none') {
          setWeatherStatus('idle');
          return;
        }

        if (graphicsTier === 'low' && weatherLayer === 'clouds') {
          setWeatherStatus('idle');
          return;
        }

        setWeatherStatus('loading');
        // Re-runs once the SDK has loaded (weatherMod is a dependency of this effect).
        if (!weatherMod) return;

        try {
          const styleLayers = mlMap.getStyle()?.layers ?? [];
          const firstSymbolLayer = styleLayers.find((l: any) => l.type === 'symbol');
          const beforeId = firstSymbolLayer ? firstSymbolLayer.id : undefined;

          let baseLayerInstance: TemperatureLayer | PrecipitationLayer | RadarLayer | undefined;
          let windLayerInstance: WindLayer | undefined;

          // 1. Base Layer
          const baseId = `mt-weather-base-${Date.now()}`;
          const windId = `mt-weather-wind-${Date.now()}`;

          if (weatherLayer === 'temp' || weatherLayer === 'precipitation' || weatherLayer === 'clouds') {
            if (weatherLayer === 'temp') {
              baseLayerInstance = new weatherMod.TemperatureLayer({
                id: baseId,
                colorramp: getRamps(weatherMod).windyStyle,
                opacity: 0.95,
              });
            } else if (weatherLayer === 'precipitation') {
              baseLayerInstance = new weatherMod.PrecipitationLayer({
                id: baseId,
                opacity: 0.8,
              });
            } else {
              baseLayerInstance = new weatherMod.RadarLayer({
                id: baseId,
                colorramp: weatherMod.ColorRamp.builtin.RADAR_CLOUD,
                opacity: 0.7,
              });
            }
            mlMap.addLayer(baseLayerInstance, beforeId);
            activeBaseLayerId.current = baseId;
            activeBaseLayerInst.current = baseLayerInstance;
          }

          // 2. Wind Overlay
          const shouldRenderWind = weatherLayer === 'wind' || (isOverlay && showWindOverlay);

          if (shouldRenderWind) {
            windLayerInstance = new weatherMod.WindLayer({
              id: windId,
              opacity: isOverlay ? 0.6 : 0.8,
              colorramp: isOverlay ? getRamps(weatherMod).whiteParticles : undefined,

              // Note: density can be adjusted between 0.1 and 2.0 depending on desired visual sparsity.
              // maxAmount must remain a power of 2 (e.g., 32, 64, 128) to prevent WebGL compilation errors.
              density: 0.5,     // Thins out the number of visible particles per 1000 sq pixels
              maxAmount: 64,    // Lowers the total allocated particles in the WebGL shader
            });

            mlMap.addLayer(windLayerInstance, beforeId);
            activeWindLayerId.current = windId;
            activeWindLayerInst.current = windLayerInstance;

            // Enforce zoom-based visibility
            manageWindVisibility();
            mlMap.on('zoom', manageWindVisibility);
          }

          // 3. Optional Hillshade promotion
          const hillshadeLayer = styleLayers.find((l: any) => l.type === 'hillshade');
          if (hillshadeLayer && beforeId) {
            try {
              mlMap.moveLayer(hillshadeLayer.id, beforeId);
            } catch (e) {
              console.warn('[Weather] Could not promote hillshade layer', e);
            }
          }

          // 4. Hook up sampling
          const doSample = () => {
            if (weatherLayer === 'temp' && baseLayerInstance) {
              sampleCityTemperatures(mlMap, weatherLayer, baseLayerInstance);
            }
          };

          const onSourceData = (e: any) => {
            // The @maptiler/weather SDK registers the source with the same ID as the layer.
            // Match either exact ID or any mt-weather-* source to handle SDK internals.
            const isOurSource =
              e.sourceId === activeBaseLayerId.current ||
              e.sourceId === activeWindLayerId.current ||
              (typeof e.sourceId === 'string' && e.sourceId.startsWith('mt-weather-'));

            if (isOurSource && e.isSourceLoaded) {
              console.log('[Weather] Tiles fully loaded from MapTiler SDK.');
              mlMap.off('sourcedata', onSourceData);
              doSample();
            }
          };

          const onError = (e: any) => {
            if (
              e.sourceId === activeBaseLayerId.current ||
              e.sourceId === activeWindLayerId.current ||
              (e.source && (e.source.id === activeBaseLayerId.current || e.source.id === activeWindLayerId.current))
            ) {
              console.error('[Weather] Source/Tile network error:', e.error || e);
            }
          };

          // We MUST clean up previous listeners before adding new ones to prevent leaks
          if (onMoveEndRef.current) {
            mlMap.off('moveend', onMoveEndRef.current);
            mlMap.off('zoomend', onMoveEndRef.current);
          }
          mlMap.on('moveend', doSample);
          mlMap.on('zoomend', doSample);
          onMoveEndRef.current = doSample;

          // Store sourcedata / error handlers so the effect cleanup can remove them
          if (onSourceDataRef.current) {
            mlMap.off('sourcedata', onSourceDataRef.current);
          }
          onSourceDataRef.current = onSourceData;
          mlMap.on('sourcedata', onSourceData);

          if (onErrorRef.current) {
            mlMap.off('error', onErrorRef.current);
          }
          onErrorRef.current = onError;
          mlMap.on('error', onError);

          // 5. High tier animation
          if (graphicsTier === 'high') {
            if (baseLayerInstance) (baseLayerInstance as any).animateByFactor(3600);
            if (windLayerInstance) (windLayerInstance as any).animateByFactor(3600);
          }

          setWeatherStatus('ok');
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error('[Weather] addLayer failed to attach:', msg);
          setWeatherStatus('error');
          activeBaseLayerId.current = null;
          activeWindLayerId.current = null;
        }
      };

      attemptAttach();
    };

    const onStyleData = () => {
      // Defer renderWeather to avoid mutating layers during MapLibre's internal render cycle.
      // The 50 ms delay is critical: when our own addLayer() triggers 'styledata',
      // getLayer() needs time to register the new layer before the guard check runs.
      if (renderWeatherTimeoutRef.current) clearTimeout(renderWeatherTimeoutRef.current);
      renderWeatherTimeoutRef.current = setTimeout(renderWeather, 50);
    };

    mlMap.on('styledata', onStyleData);
    onStyleData();

    return () => {
      mlMap.off('styledata', onStyleData);
      mlMap.off('idle', onStyleData);
      if (renderWeatherTimeoutRef.current) {
        clearTimeout(renderWeatherTimeoutRef.current);
        renderWeatherTimeoutRef.current = null;
      }
      if (onMoveEndRef.current) {
        mlMap.off('moveend', onMoveEndRef.current);
        mlMap.off('zoomend', onMoveEndRef.current);
        onMoveEndRef.current = null;
      }
      if (onSourceDataRef.current) {
        mlMap.off('sourcedata', onSourceDataRef.current);
        onSourceDataRef.current = null;
      }
      if (onErrorRef.current) {
        mlMap.off('error', onErrorRef.current);
        onErrorRef.current = null;
      }
      if (attachTimeoutRef.current) {
        clearTimeout(attachTimeoutRef.current);
        attachTimeoutRef.current = null;
      }
      if (activeBaseLayerId.current) {
        try {
          if (activeBaseLayerInst.current) {
            if (typeof activeBaseLayerInst.current.animateByFactor === 'function') activeBaseLayerInst.current.animateByFactor(0);
            if (typeof activeBaseLayerInst.current.destroy === 'function') activeBaseLayerInst.current.destroy();
          }
          if (mlMap.getLayer(activeBaseLayerId.current)) {
            mlMap.removeLayer(activeBaseLayerId.current);
          }
        } catch { }
        activeBaseLayerId.current = null;
        activeBaseLayerInst.current = null;
      }
      if (manageWindVisibilityRef.current) {
        mlMap.off('zoom', manageWindVisibilityRef.current);
        manageWindVisibilityRef.current = null;
      }
      if (activeWindLayerId.current) {
        try {
          if (activeWindLayerInst.current) {
            if (typeof activeWindLayerInst.current.animateByFactor === 'function') activeWindLayerInst.current.animateByFactor(0);
            if (typeof activeWindLayerInst.current.destroy === 'function') activeWindLayerInst.current.destroy();
          }
          if (mlMap.getLayer(activeWindLayerId.current)) {
            mlMap.removeLayer(activeWindLayerId.current);
          }
        } catch { }
        activeWindLayerId.current = null;
        activeWindLayerInst.current = null;
      }
      setCityWeatherLabels(EMPTY_LABELS);
    };
  }, [weatherLayer, showWindOverlay, graphicsTier, sampleCityTemperatures, setCityWeatherLabels, weatherMod]);

  useEffect(() => {
    if (!legendCanvasRef.current) return;
    legendCanvasRef.current.innerHTML = '';
    if (!weatherMod) return;

    if (weatherLayer === 'temp') {
      const canvas = getRamps(weatherMod).windyStyle.getCanvasStrip();
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.borderRadius = '4px';
      legendCanvasRef.current.appendChild(canvas);
    } else if (weatherLayer === 'precipitation') {
      const canvas = weatherMod.ColorRamp.builtin.PRECIPITATION.getCanvasStrip();
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.borderRadius = '4px';
      legendCanvasRef.current.appendChild(canvas);
    }
  }, [weatherLayer, legendCanvasRef, weatherMod]);

  useEffect(() => {
    if (weatherLayer !== 'temp') {
      setCityWeatherLabels(EMPTY_LABELS);
    }
  }, [weatherLayer, setCityWeatherLabels]);

  return { weatherStatus, cityWeatherLabels };
}