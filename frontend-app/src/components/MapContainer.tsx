import { useState, useRef, useCallback, useEffect, useMemo, type CSSProperties } from 'react';
import Map, {
  type MapRef,
  type MapEvent,
} from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { config, Map as MaptilerMap } from '@maptiler/sdk';
import '@maptiler/sdk/style.css';
import type { ViewMode } from '../types';
import EarthCrossSection from './EarthCrossSection';
import GeologicalStratification from './GeologicalStratification';
import { useGeography } from '../hooks/useGeography';
import ProvinceDetailsPanel from './HUD/ProvinceDetailsPanel';
import { useWeather, type GraphicsTier, type WeatherLayer } from '../hooks/useWeather';
import { useMapInteractions } from '../hooks/useMapInteractions';
import { GLOBE_VIEW, CROSS_SECTION_ZOOM_THRESHOLD, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import SettingsDropdown from './HUD/SettingsDropdown';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';
import PlayerHud from './PlayerHud';
import GameLobbyOverlay from './HUD/GameLobbyOverlay';
import { earthService } from '../services/earthService';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { teacherService } from '../services/teacherService';
import { WifiOff, Loader2, Wifi, AlertTriangle } from 'lucide-react';
import { useStompMonitoring } from '../hooks/useStompMonitoring';
import BaseMapLayers from './MapLayers/BaseMapLayers';
import ProvincesLayer from './MapLayers/ProvincesLayer';
import DensityHeatmapLayer from './MapLayers/DensityHeatmapLayer';
import ProvinceMarkers from './MapLayers/ProvinceMarkers';
import { getFlagEmoji, getOptimalGraphicsTier, GRAPHICS_STORAGE_KEY } from '../utils/mapHelpers';
import { useMapStyle } from '../hooks/useMapStyle';
import { usePopulationDensity } from '../hooks/usePopulationDensity';
import { usePlayerProgression } from '../hooks/usePlayerProgression';
import NPCDialogueBox from './HUD/NPCDialogueBox';
import { useProvinceGeoData } from '../hooks/useProvinceGeoData';

// ─── MapTiler API Key ──────────────────────────────────────────────────────────
// Must be set before any SDK map is instantiated.
config.apiKey = 'BlEfBgEJM1KTHsL8GhXf';

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── Teacher Monitoring Mode (Routing Params) ──────────────────────────────
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const classId = searchParams.get('classId');

  // ── High-level state ────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>(classId ? 'GLOBE' : 'LOBBY');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mapVariant, setMapVariant] = useState<MapVariant>('satellite');
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');
  const [showWindOverlay, setShowWindOverlay] = useState<boolean>(true);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [provincesGeoJson, setProvincesGeoJson] = useState<any>(null);

  // ── Player Progression State ─────────────────────────────────────────────────
  const { level, xp, maxXp, addXp } = usePlayerProgression(12, 650, 1000);

  // ── Province Geo Data ────────────────────────────────────────────────────────
  const { data: provinceGeoData } = useProvinceGeoData(selectedProvince);

  // ── Filter Caching Ref ───────────────────────────────────────────────────────
  const originalFiltersRef = useRef<Record<string, any>>({});

  // ── Teacher Monitoring Mode ──────────────────────────────────────────────────
  const [endingSession, setEndingSession] = useState(false);
  const [monitorError, setMonitorError] = useState<string | null>(null);

  // Live STOMP connection to the presentation channel. Only active when classId
  // is present. Cleanup on unmount deactivates the socket so the backend's
  // SessionDisconnectEvent fires for the teacher's connection.
  const { status: monitorStatus, events: monitorEvents } = useStompMonitoring(classId);

  const handleStopMonitoring = async () => {
    if (!classId) return;
    setEndingSession(true);
    try {
      await teacherService.endSession(classId);
      // Navigating unmounts MapContainer -> useStompMonitoring cleanup closes the socket.
      navigate(`/teacher-dashboard?class=${classId}`);
    } catch (err) {
      console.error('Failed to end session:', err);
      setMonitorError('Không thể kết thúc buổi học. Vui lòng thử lại.');
      setEndingSession(false);
    }
  };

  const customMapStyle = useMapStyle(mapVariant);

  // ── Clear filter cache when base style changes ───────────────────────────────
  useEffect(() => {
    originalFiltersRef.current = {};
  }, [mapVariant]);

  const {
    densityGeoJson,
    isFetchingDensity,
    handleFetchPopulationDensity,
    setDensityGeoJson,
  } = usePopulationDensity(selectedProvince);

  // Ref mirror so applyGlobe callbacks read the live weatherLayer value
  const weatherLayerRef = useRef<WeatherLayer>('none');
  weatherLayerRef.current = weatherLayer;

  // Ref mirror so the weather auto-switch effect reads the CURRENT mapVariant
  // without needing it in the dependency array (which would cause an infinite loop).
  const mapVariantRef = useRef<MapVariant>(mapVariant);
  mapVariantRef.current = mapVariant;

  const previousMapVariant = useRef<MapVariant>('satellite');

  // ── Graphics Tier: lazy init reads localStorage / hardware once ─────────────
  const [graphicsTier, setGraphicsTier] = useState<GraphicsTier>(getOptimalGraphicsTier);

  // Ref mirror so applyGlobe (closed inside handleMapLoad) always reads the
  // current tier without being part of the closure's capture list.
  const graphicsTierRef = useRef<GraphicsTier>(graphicsTier);
  graphicsTierRef.current = graphicsTier;

  const handleGraphicsChange = useCallback((tier: GraphicsTier) => {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, tier);
    setGraphicsTier(tier);
  }, []);

  // ── Map refs ────────────────────────────────────────────────────────────────
  // The react-map-gl MapRef — gives us access to the underlying maplibre-gl Map
  const mapRef = useRef<MapRef>(null);

  // Ref for the generated ColorRamp legend canvas (passed to useWeather)
  const legendCanvasRef = useRef<HTMLDivElement>(null);

  // Ref to the @maptiler/sdk Map instance — required by weather layer onAdd()
  // because TileLayer.onAdd(map: MapSDK, ...) calls SDK-specific methods that
  // don't exist on a plain maplibre-gl Map instance.
  const sdkMapRef = useRef<MaptilerMap | null>(null);

  // ── Map Interactions Hook ───────────────────────────────────────────────────
  const {
    hoveredCountry,
    selectedCountry,
    currentZoom,
    hasCameraSettled,
    handleZoom,
    handleMouseMove,
    handleMouseLeave,
    handleMapClick,
  } = useMapInteractions(
    mapRef,
    viewMode,
    isTransitioning,
    setIsTransitioning,
    GLOBE_VIEW.zoom,
    setSelectedProvince,
    selectedProvince
  );

  // ── Weather hook ────────────────────────────────────────────────────────────
  // Owns the entire MapTiler weather layer lifecycle + legend canvas rendering.
  const { weatherStatus, cityWeatherLabels } = useWeather(sdkMapRef, weatherLayer, showWindOverlay, graphicsTier, legendCanvasRef);

  // ── Geography Hook ──────────────────────────────────────────────────────────
  const activeCountryName = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.name || selectedCountry : '';

  const selectedMapItem = useMemo(() => {
    if (selectedProvince && provinceGeoData?.details) {
      const provinceName = selectedProvince
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const description = provinceGeoData.details.description || 'A beautiful province.';
      return { name: provinceName, type: 'Province', description };
    }
    // Fallback to country if no province selected
    if (selectedCountry) {
      return {
        name: activeCountryName,
        type: 'Country',
        description: `This is ${activeCountryName}.`
      };
    }
    return null;
  }, [selectedProvince, provinceGeoData, selectedCountry, activeCountryName]);

  const handleQuizAnswered = useCallback((result: { correct: boolean; streak: number }) => {
    if (result.correct) {
      addXp(50 + result.streak * 25);
    }
  }, [addXp]);

  // IT MUST LOOK EXACTLY LIKE THIS:
  const activeSlug = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.slug : null;
  const { data: regionData, loading: regionLoading } = useGeography('COUNTRY', activeSlug);
  const activeFlag = selectedCountry ? getFlagEmoji(selectedCountry) : '🌍';
  const loadedCountrySlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedCountry && activeSlug) {
      if (loadedCountrySlugRef.current === activeSlug && provincesGeoJson) return;
      earthService.getProvincesGeoJson(activeSlug)
        .then(data => {
          loadedCountrySlugRef.current = activeSlug;
          setProvincesGeoJson(data);
        })
        .catch(err => console.error("Failed to fetch provinces GeoJSON", err));
    } else {
      setProvincesGeoJson(null);
      loadedCountrySlugRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, activeSlug]);

  useEffect(() => {
    if (hasCameraSettled && provincesGeoJson) {
      setIsTransitioning(false);
    }
  }, [hasCameraSettled, provincesGeoJson, setIsTransitioning]);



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
    if (typeof (mlMap as any).getSdkConfig !== 'function') {
      (mlMap as any).getSdkConfig = () => ({ apiKey: config.apiKey });
    }
    if (typeof (mlMap as any).getMaptilerSessionId !== 'function') {
      (mlMap as any).getMaptilerSessionId = () => config.session ?? 'default-session-id';
    }

    sdkMapRef.current = mlMap as unknown as MaptilerMap;

    const applyGlobe = () => {
      const tier = graphicsTierRef.current;

      if (tier === 'low') {
        // Low tier: flat 2-D Mercator — skip globe WebGL, no atmosphere overhead.
        map.setProjection({ type: 'mercator' });
        // Mercator projection renders incorrectly (tiled / tilted) when pitch
        // is non-zero at low zoom levels. Force pitch to 0 immediately.
        if (map.getPitch() !== 0) {
          map.easeTo({ pitch: 0, duration: 300 });
        }
        // Remove sky so the atmosphere shader doesn't run.
        try { map.setSky({}); } catch { /* not all styles support setSky */ }
      } else {
        // Medium / High: full 3-D globe with atmospheric sky halo.
        map.setProjection({ type: 'globe' });
        map.setSky({
          'sky-color': '#88C6FC',
          'sky-horizon-blend': 0.5,
          'horizon-color': '#ffffff',
          'horizon-fog-blend': 0.1,
          'fog-color': '#0a0a1a',
          'fog-ground-blend': 0.9,
        });
      }
    };

    const buildConditions = () => {
      const forbiddenWords = ['south china sea', 'sansha', 'nansha', 'paracel', 'spratly'];
      const textProperties = ['name:en', 'name', 'name:latin', 'name_en', 'name_int', 'name:nonlatin'];

      const conditions: any[] = [];
      forbiddenWords.forEach(word => {
        textProperties.forEach(prop => {
          conditions.push([
            '==',
            ['index-of', word, ['downcase', ['to-string', ['coalesce', ['get', prop], '']]]],
            -1
          ]);
        });
      });
      return conditions;
    };

    const applyFilters = () => {
      const style = map.getStyle();
      if (!style || !style.layers) return;

      const conditions = buildConditions();

      style.layers.forEach((layer: any) => {
        // Skip custom app layers, weather SDK-managed layers, and non-symbol types.
        // The weather SDK owns its own layers (prefixed 'mt-weather-') and
        // calling setFilter on them causes 'detached layer' errors.
        if (!layer.id) return;
        if (layer.id.startsWith('custom-')) return;
        if (layer.id.startsWith('mt-weather-')) return;
        if (layer.id === 'city-weather-labels') return;

        // CRITICAL: Only apply content-filter expressions to 'symbol' layers.
        // Line/fill layers (waterway, water-area, etc.) use old-style 'in' filters
        // where array values must be strings — injecting expression conditions into
        // them causes: "string expected, array found".
        if (layer.type !== 'symbol') return;

        const textField = layer.layout?.['text-field'];
        if (!textField) return;
        const textStr = JSON.stringify(textField);
        if (!textStr.includes('name')) return;

        if (!(layer.id in originalFiltersRef.current)) {
          try {
            originalFiltersRef.current[layer.id] = map.getFilter(layer.id) ?? null;
          } catch {
            return; // layer may not be ready yet
          }
        }

        const convertOldToNew = (f: any): any => {
          if (!Array.isArray(f) || f.length === 0) return f;
          const op = f[0];

          const getKey = (k: string) => k === '$type' ? ['geometry-type'] : k === '$id' ? ['id'] : ['get', k];

          if (['==', '!=', '>', '<', '>=', '<='].includes(op) && typeof f[1] === 'string') {
            return [op, getKey(f[1]), f[2]];
          }
          if (op === 'in' && typeof f[1] === 'string') {
            return ['in', getKey(f[1]), ['literal', f.slice(2)]];
          }
          if (op === '!in' && typeof f[1] === 'string') {
            return ['!', ['in', getKey(f[1]), ['literal', f.slice(2)]]];
          }
          if (op === 'has' && typeof f[1] === 'string') {
            return f[1] === '$type' || f[1] === '$id' ? true : ['has', f[1]];
          }
          if (op === '!has' && typeof f[1] === 'string') {
            return f[1] === '$type' || f[1] === '$id' ? false : ['!', ['has', f[1]]];
          }
          if (['all', 'any'].includes(op)) {
            return [op, ...f.slice(1).map(convertOldToNew)];
          }
          if (op === 'none') {
            return ['!', ['any', ...f.slice(1).map(convertOldToNew)]];
          }
          return f;
        };

        const baseFilter = convertOldToNew(originalFiltersRef.current[layer.id]);

        let newFilter: any[];
        if (baseFilter && Array.isArray(baseFilter)) {
          newFilter = ['all', baseFilter, ...conditions];
        } else {
          newFilter = ['all', ...conditions];
        }

        // Force MapLibre to parse this strictly as a new expression
        const finalFilter = ['case', newFilter, true, false];

        try {
          map.setFilter(layer.id, finalFilter as any);
        } catch (err) {
          console.warn(`[applyFilters] Could not apply filter to layer ${layer.id}`, err);
        }
      });
    };

    applyGlobe(); // first load
    applyFilters();

    // Explicitly listen to 'style.load' which only fires when a new base style is loaded,
    // avoiding the reactive 'styledata' loop that triggers on every paint property mutation.
    map.on('style.load', () => {
      applyGlobe();
      applyFilters();
    });


    // Native debug click listener to bypass React-Map-GL's interactiveLayerIds filter
    map.on('click', (e: any) => {
      console.log('\n--- 🛑 NATIVE MAP CLICK DEBUG ---');
      const features = map.queryRenderedFeatures(e.point);
      if (features.length === 0) {
        console.log('No features found at this point.');
      } else {
        features.forEach((f: any) => {
          console.log(`Layer: ${f.layer.id} (Type: ${f.layer.type})`);
          console.log('Props:', f.properties);
        });
      }
    });
  };

  // ── Auto-rotate the globe in LOBBY mode ──────────────────────────────────────
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const rotateGlobe = (time: number) => {
      const map = mapRef.current;
      if (map && viewMode === 'LOBBY') {
        const dt = time - lastTime;
        lastTime = time;
        const degreesPerSecond = 2;
        const deltaLng = (degreesPerSecond * dt) / 1000;
        const currentCenter = map.getCenter();
        map.jumpTo({ center: [currentCenter.lng + deltaLng, currentCenter.lat] });
      }
      animationFrameId = requestAnimationFrame(rotateGlobe);
    };

    if (viewMode === 'LOBBY') {
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(rotateGlobe);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [viewMode]);

  // ── Play Now from Lobby ──────────────────────────────────────────────────────
  const handlePlayNow = useCallback(() => {
    setViewMode('GLOBE');
    mapRef.current?.flyTo({
      center: [GLOBE_VIEW.longitude, GLOBE_VIEW.latitude],
      zoom: GLOBE_VIEW.zoom,
      pitch: GLOBE_VIEW.pitch,
      bearing: GLOBE_VIEW.bearing,
      duration: 2000,
      essential: true
    });
  }, []);

  // ── Drill into Earth (country-level cross-section) ──────────────────────────
  const handleDrillIn = useCallback(() => {
    setViewMode('CROSS_SECTION');
  }, []);

  // ── Look Forward into Province (province-level stratification) ───────────────
  const handleLookForward = useCallback(() => {
    setViewMode('PROVINCE_STRATIGRAPHY');
  }, []);

  // ── Back from province stratification ────────────────────────────────────────
  const handleBackFromStratigraphy = useCallback(() => {
    setViewMode('GLOBE');
  }, []);

  // ── Back to Globe ────────────────────────────────────────────────────────────
  const handleBackToGlobe = useCallback(() => {
    setViewMode('GLOBE');
  }, []);

  // ── Auto-switch basemap for weather contrast ─────────────────────────────────
  useEffect(() => {
    if (weatherLayer === 'temp' || weatherLayer === 'precipitation') {
      // Only cache and switch if we aren't already in dark mode
      if (mapVariant !== 'dark') {
        previousMapVariant.current = mapVariant;
        setMapVariant('dark');
      }
    } else {
      // Restore the user's previously selected variant when weather is turned off
      if (mapVariant !== previousMapVariant.current) {
        setMapVariant(previousMapVariant.current);
      }
    }
  }, [weatherLayer, mapVariant]);

  // ── Re-apply projection when tier changes (map already loaded) ───────────────
  // The applyGlobe inside handleMapLoad fires on styledata, but when the user
  // toggles the tier at runtime we need to push the projection change immediately.
  //
  // IMPORTANT: use sdkMapRef.current (the raw maplibre-gl Map stored in
  // handleMapLoad) — NOT mapRef.current, which is the react-map-gl MapRef
  // wrapper and does NOT expose setProjection / setSky directly.
  useEffect(() => {
    const mlMap = sdkMapRef.current as unknown as {
      isStyleLoaded(): boolean;
      setProjection(p: { type: string }): void;
      setSky(sky: Record<string, unknown>): void;
    } | null;
    if (!mlMap || !mlMap.isStyleLoaded()) return;

    if (graphicsTier === 'low') {
      mlMap.setProjection({ type: 'mercator' });
      try { mlMap.setSky({}); } catch { /* not all styles support setSky */ }
    } else {
      mlMap.setProjection({ type: 'globe' });
      mlMap.setSky({
        'sky-color': '#88C6FC',
        'sky-horizon-blend': 0.5,
        'horizon-color': '#ffffff',
        'horizon-fog-blend': 0.1,
        'fog-color': '#0a0a1a',
        'fog-ground-blend': 0.9,
      });
    }
  }, [graphicsTier]);

  // ── Derived UI state ─────────────────────────────────────────────────────────
  const mapHidden = viewMode === 'CROSS_SECTION' || viewMode === 'PROVINCE_STRATIGRAPHY';
  const isInteractiveHover = hoveredCountry ? !!INTERACTIVE_COUNTRIES[hoveredCountry.iso] : false;
  const canDrillIn =
    selectedCountry !== null &&
    currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD &&
    !isTransitioning &&
    viewMode === 'GLOBE';

  // Handler that also keeps `previousMapVariant` ref in sync before switching.
  // We always save the chosen variant so that turning weather off restores the
  // correct style — including 'dark' if the user explicitly selected it.
  const handleVariantChange = useCallback((variant: MapVariant) => {
    // Lock the manual style switcher while weather layers are active
    if (weatherLayer === 'temp' || weatherLayer === 'precipitation') return;

    previousMapVariant.current = variant;
    setMapVariant(variant);
  }, [weatherLayer]);

  const handleCloseProvinceDetails = useCallback(() => {
    setSelectedProvince(null);
    setDensityGeoJson(null);
  }, [setDensityGeoJson]);

  const wrapperStyle: CSSProperties = useMemo(() => (
    mapVariant === 'satellite'
      ? {
        backgroundColor: '#000000',
        backgroundImage: "url('/images/space-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'background 0.6s ease',
      }
      : mapVariant === 'dark'
        ? {
          backgroundColor: '#050510',
          transition: 'background 0.6s ease',
        }
        : {
          background: 'radial-gradient(circle at center, #c5e1eb 0%, #4a729c 40%, #243b55 100%)',
          transition: 'background 0.6s ease',
        }
  ), [mapVariant]);

  const interactiveLayerIds = useMemo(() => [
    ...(!selectedCountry ? ['countries-hover-fill'] : []),
    ...(selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 ? ['provinces-fill'] : [])
  ], [selectedCountry, currentZoom]);

  return (
    <div className="w-screen h-screen relative overflow-clip" style={wrapperStyle}>

      {/* ── MapLibre Globe ── */}
      <div
        className={[
          'absolute inset-0 transition-opacity',
          mapHidden
            ? 'opacity-0 pointer-events-none duration-700'
            : 'opacity-100 duration-500',
        ].join(' ')}
      >
        {customMapStyle && (
          <Map
            mapLib={maplibregl}
            ref={mapRef}
            id="globe-map"
            initialViewState={{
              longitude: GLOBE_VIEW.longitude,
              latitude: GLOBE_VIEW.latitude,
              zoom: viewMode === 'LOBBY' ? 1.5 : GLOBE_VIEW.zoom,
              pitch: GLOBE_VIEW.pitch,
              bearing: GLOBE_VIEW.bearing,
            }}
            mapStyle={customMapStyle || "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"}
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
            onLoad={handleMapLoad}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleMapClick}
            onZoom={handleZoom}
            attributionControl={false}
            interactiveLayerIds={interactiveLayerIds}
            minZoom={0}
            maxPitch={85}
          >
            <BaseMapLayers weatherLayer={weatherLayer} cityWeatherLabels={cityWeatherLabels} />

            <ProvincesLayer
              selectedCountry={selectedCountry}
              currentZoom={currentZoom}
              provincesGeoJson={provincesGeoJson}
              selectedProvince={selectedProvince}
            />

            <DensityHeatmapLayer densityGeoJson={densityGeoJson} />

            <ProvinceMarkers
              selectedCountry={selectedCountry}
              currentZoom={currentZoom}
              provincesGeoJson={provincesGeoJson}
              setSelectedProvince={setSelectedProvince}
            />
          </Map>
        )}
      </div>

      {/* Render the details panel conditionally */}
      {viewMode === 'GLOBE' && selectedProvince && (
        <ProvinceDetailsPanel
          provinceSlug={selectedProvince}
          onClose={handleCloseProvinceDetails}
          onLookForward={handleLookForward}
          onPopulationClick={handleFetchPopulationDensity}
          isFetchingDensity={isFetchingDensity}
          densityLoaded={densityGeoJson !== null}
        />
      )}

      {/* ── Game Lobby Overlay ── */}
      {viewMode === 'LOBBY' && !classId && (
        <GameLobbyOverlay onPlayNow={handlePlayNow} />
      )}

      {/* ── EarthCrossSection (country-level) ── */}
      {viewMode === 'CROSS_SECTION' && (
        <EarthCrossSection
          data={regionData}
          loading={regionLoading}
          entityName={activeCountryName}
          entityFlag={activeFlag}
          onBackToGlobe={handleBackToGlobe}
        />
      )}

      {/* ── GeologicalStratification (province-level) ── */}
      {viewMode === 'PROVINCE_STRATIGRAPHY' && selectedProvince && (
        <GeologicalStratification
          provinceSlug={selectedProvince}
          provinceName={selectedProvince
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')}
          countryFlag={activeFlag}
          onBack={handleBackFromStratigraphy}
        />
      )}

      {/* ── HUD: Top-centre Branding + Style Switcher ── */}
      {viewMode === 'GLOBE' && (
        <StyleSwitcher mapVariant={mapVariant} onVariantChange={handleVariantChange} />
      )}

      {/* ── HUD: Teacher Monitoring Mode (Top Left) ── */}
      {classId && (
        <div className="absolute top-5 left-5 z-30 flex flex-col gap-2 w-80 max-w-[80vw]">
          {/* Status badge */}
          <div className={[
            'text-white px-4 py-2.5 rounded-2xl backdrop-blur-md shadow-lg flex items-center gap-3',
            monitorStatus === 'connected'
              ? 'bg-green-600/90 border border-green-500/50'
              : monitorStatus === 'connecting'
                ? 'bg-slate-700/90 border border-slate-500/50'
                : 'bg-red-600/90 border border-red-500/50',
          ].join(' ')}>
            {/* Status dot */}
            {monitorStatus === 'connected' ? (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
            ) : monitorStatus === 'connecting' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : monitorStatus === 'error' ? (
              <AlertTriangle className="w-3.5 h-3.5" />
            ) : (
              <Wifi className="w-3.5 h-3.5" />
            )}
            <span className="font-bold text-sm tracking-wide">
              {monitorStatus === 'connected'
                ? 'LIVE — CONNECTED'
                : monitorStatus === 'connecting'
                  ? 'CONNECTING…'
                  : monitorStatus === 'error'
                    ? 'DISCONNECTED'
                    : 'IDLE'}
            </span>
            <button
              onClick={handleStopMonitoring}
              disabled={endingSession}
              className="ml-auto bg-white/20 hover:bg-white/30 transition-colors px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {endingSession ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
              Stop Session
            </button>
          </div>

          {/* Stop error toast */}
          {monitorError && (
            <div className="bg-red-100 text-red-700 px-3 py-2 rounded-xl text-xs font-medium border border-red-200 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              {monitorError}
            </div>
          )}

          {/* Live sync feed */}
          <div className="bg-black/40 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 text-white max-h-64 overflow-y-auto">
            <div className="px-4 py-2 border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-white/70 flex items-center justify-between">
              <span>Live sync feed</span>
              <span className="text-white/50">{monitorEvents.length}</span>
            </div>
            {monitorEvents.length === 0 ? (
              <p className="px-4 py-3 text-xs text-white/50 italic">Chưa có sự kiện. Đang chờ dữ liệu trình chiếu…</p>
            ) : (
              <ul className="divide-y divide-white/5">
                {monitorEvents.map(evt => (
                  <li key={evt.id} className="px-4 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-green-300">
                        {evt.message.action || 'EVENT'}
                      </span>
                      <span className="text-white/40">
                        {new Date(evt.receivedAt).toLocaleTimeString('vi-VN')}
                      </span>
                    </div>
                    <div className="text-white/70 mt-0.5 truncate">
                      {evt.message.slug ? `target: ${evt.message.slug}` : ''}
                      {evt.message.cameraPosition
                        ? ` · cam: ${evt.message.cameraPosition.longitude?.toFixed?.(1) ?? '?'}, ${evt.message.cameraPosition.latitude?.toFixed?.(1) ?? '?'}`
                        : ''}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ── HUD: Bottom overlays (tooltips, hints, drill button) ── */}
      {viewMode !== 'LOBBY' && (
        <MapOverlays
          viewMode={viewMode}
          hoveredCountry={hoveredCountry}
          selectedCountry={selectedCountry}
          isTransitioning={isTransitioning}
          canDrillIn={canDrillIn}
          isInteractiveHover={isInteractiveHover}
          interactiveCountries={INTERACTIVE_COUNTRIES}
          onDrillIn={handleDrillIn}
        />
      )}

      {/* ── HUD: Right-side panel (Graphics + Weather) ── */}
      <div className="absolute top-4 right-16 z-50 flex flex-col items-end gap-2">

        {viewMode === 'GLOBE' && (
          <SettingsDropdown
            graphicsTier={graphicsTier}
            onGraphicsChange={handleGraphicsChange}
            weatherLayer={weatherLayer}
            setWeatherLayer={setWeatherLayer}
            weatherStatus={weatherStatus}
            legendCanvasRef={legendCanvasRef}
            showWindOverlay={showWindOverlay}
            setShowWindOverlay={setShowWindOverlay}
          />
        )}

        {/* DEV viewMode badge */}
        {viewMode !== 'LOBBY' && (
          <div className={[
            'flex items-center gap-2 backdrop-blur-sm rounded-full px-3 py-1.5 border',
            viewMode === 'GLOBE'
              ? 'bg-gray-900/80 border-gray-700'
              : viewMode === 'PROVINCE_STRATIGRAPHY'
                ? 'bg-emerald-950/80 border-emerald-700/50'
                : 'bg-violet-900/80 border-violet-600/50',
          ].join(' ')}>
            <span className={[
              'w-2 h-2 rounded-full animate-pulse',
              viewMode === 'GLOBE'
                ? 'bg-emerald-400'
                : viewMode === 'PROVINCE_STRATIGRAPHY'
                  ? 'bg-emerald-300'
                  : 'bg-violet-400',
            ].join(' ')} />
            <span className={[
              'text-xs font-mono',
              viewMode === 'GLOBE'
                ? 'text-gray-400'
                : viewMode === 'PROVINCE_STRATIGRAPHY'
                  ? 'text-emerald-300'
                  : 'text-violet-300',
            ].join(' ')}>
              {viewMode}
            </span>
          </div>
        )}
      </div>

      {viewMode !== 'LOBBY' && (
        <>
          <NPCDialogueBox
            selectedMapItem={selectedMapItem}
            onQuizAnswered={handleQuizAnswered}
          />
          {!classId && (
            <PlayerHud
              name="Nguyễn Trần Gia Bảo"
              level={level}
              xp={xp}
              maxXp={maxXp}
              title="Falling Blossom"
              titleEffect="blossom"
            />
          )}
        </>
      )}
    </div>
  );
}