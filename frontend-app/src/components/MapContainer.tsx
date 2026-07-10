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
import { WifiOff, Loader2 } from 'lucide-react';
import BaseMapLayers from './MapLayers/BaseMapLayers';
import ProvincesLayer from './MapLayers/ProvincesLayer';
import DensityHeatmapLayer from './MapLayers/DensityHeatmapLayer';
import ProvinceMarkers from './MapLayers/ProvinceMarkers';
import { getFlagEmoji, getOptimalGraphicsTier, GRAPHICS_STORAGE_KEY } from '../utils/mapHelpers';
import { useMapStyle } from '../hooks/useMapStyle';
import { usePopulationDensity } from '../hooks/usePopulationDensity';

// ─── MapTiler API Key ──────────────────────────────────────────────────────────
// Must be set before any SDK map is instantiated.
config.apiKey = 'BlEfBgEJM1KTHsL8GhXf';

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── High-level state ────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('LOBBY');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mapVariant, setMapVariant] = useState<MapVariant>('satellite');
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');
  const [showWindOverlay, setShowWindOverlay] = useState<boolean>(true);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [provincesGeoJson, setProvincesGeoJson] = useState<any>(null);
  const [customMapStyle, setCustomMapStyle] = useState<any>(null);

  // ── Teacher Monitoring Mode ──────────────────────────────────────────────────
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const classId = searchParams.get('classId');
  const [endingSession, setEndingSession] = useState(false);

  const handleStopMonitoring = async () => {
    if (!classId) return;
    setEndingSession(true);
    try {
      await teacherService.endSession(classId);
      // Quay về trang dashboard quản lý lớp
      navigate(`/teacher-dashboard?class=${classId}`);
    } catch (err) {
      console.error('Failed to end session:', err);
      alert('Không thể kết thúc buổi học. Vui lòng thử lại.');
      setEndingSession(false);
    }
  };

  // ── Pre-compile Map Style ───────────────────────────────────────────────────
  useEffect(() => {
    let active = true;
    fetch(`${MAP_STYLES[mapVariant]}?key=${config.apiKey}`)
      .then(res => res.json())
      .then(style => {
        if (!active || !style || !style.layers) return;
        
        const forbiddenWords = ['south china sea', 'sansha', 'nansha', 'paracel', 'spratly'];
        const textProperties = ['name:en', 'name', 'name:latin', 'name_en', 'name_int', 'name:nonlatin'];

        style.layers.forEach((layer: any) => {
          if (layer.id && layer.id.startsWith('custom-')) {
            return;
          }

          const layerIdLower = layer.id ? layer.id.toLowerCase() : '';
          const isTargetLayer = layer.type === 'symbol' || 
            ['water', 'place', 'settlement', 'label', 'ocean', 'marine', 'sea'].some(k => layerIdLower.includes(k));

  const customMapStyle = useMapStyle(mapVariant);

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
    setSelectedCountry,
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

    const applyFilters = () => {
      const style = map.getStyle();
      if (!style || !style.layers) return;

      const forbiddenWords = ['south china sea', 'sansha', 'nansha', 'paracel', 'spratly'];
      const textProperties = ['name:en', 'name', 'name:latin', 'name_en', 'name_int', 'name:nonlatin'];

      style.layers.forEach((layer: any) => {
        if (layer.id && layer.id.startsWith('custom-')) return;
        if (layer.type === 'raster' || layer.type === 'background' || layer.type === 'hillshade') return;

        const layerIdLower = layer.id ? layer.id.toLowerCase() : '';
        const isTargetLayer = layer.type === 'symbol' ||
          ['water', 'place', 'settlement', 'label', 'ocean', 'marine', 'sea'].some(k => layerIdLower.includes(k));

        if (isTargetLayer) {
          const currentFilter = map.getFilter(layer.id);
          const filterStr = JSON.stringify(currentFilter || []);

          if (filterStr.includes('south china sea')) return;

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

          let newFilter: any[];
          if (currentFilter && Array.isArray(currentFilter)) {
            if (currentFilter[0] === 'all') {
              newFilter = [...currentFilter, ...conditions];
            } else {
              newFilter = ['all', currentFilter, ...conditions];
            }
          } else if (currentFilter) {
            newFilter = ['all', currentFilter, ...conditions];
          } else {
            newFilter = ['all', ...conditions];
          }

          try {
            map.setFilter(layer.id, newFilter as any);
          } catch (err) {
            console.warn(`[applyFilters] Could not apply filter to layer ${layer.id}`, err);
          }
        }
      });
    };

    applyGlobe(); // first load
    applyFilters();
    map.on('styledata', (e: any) => {
      if (e && e.dataType !== 'style') return;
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
      zoom: GLOBE_VIEW.zoom,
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
    setSelectedCountry(null);
    setSelectedProvince(null);
    setTimeout(() => {
      mapRef.current?.flyTo({
        center: [GLOBE_VIEW.longitude, GLOBE_VIEW.latitude],
        zoom: GLOBE_VIEW.zoom,
        pitch: GLOBE_VIEW.pitch,
        bearing: GLOBE_VIEW.bearing,
        duration: 1800,
        essential: true,
      });
    }, 50);
  }, [setSelectedCountry]);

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
      {viewMode === 'LOBBY' && (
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
        <div className="absolute top-5 left-5 z-30 flex flex-col gap-2">
          <div className="bg-red-600/90 text-white px-4 py-2.5 rounded-2xl backdrop-blur-md shadow-lg flex items-center gap-3 border border-red-500/50">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
            </span>
            <span className="font-bold text-sm tracking-wide">LIVE MONITORING</span>
            <button
              onClick={handleStopMonitoring}
              disabled={endingSession}
              className="ml-3 bg-white/20 hover:bg-white/30 transition-colors px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {endingSession ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
              Stop Session
            </button>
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
        <PlayerHud
          name="Nguyễn Trần Gia Bảo"
          level={12}
          xp={650}
          maxXp={1000}
          title="Falling Blossom"
          titleEffect="blossom"
        /> 
      )}
    </div>
  );
}