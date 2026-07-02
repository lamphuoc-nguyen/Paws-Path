import { useState, useRef, useCallback, useEffect, type CSSProperties } from 'react';
import Map, {
  Source,
  Layer,
  type MapRef,
  type MapEvent,
  type LayerProps,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maptilersdk from '@maptiler/sdk';
import { config, Map as MaptilerMap } from '@maptiler/sdk';
import '@maptiler/sdk/style.css';
import { VIETNAM_DATA } from '../data/countryData';
import type { ViewMode } from '../types';
import EarthCrossSection from './EarthCrossSection';
import { useWeather, type GraphicsTier, type WeatherLayer } from '../hooks/useWeather';
import { useMapInteractions } from '../hooks/useMapInteractions';
import { MAP_STYLES, GLOBE_VIEW, CROSS_SECTION_ZOOM_THRESHOLD, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import GraphicsToggle from './HUD/GraphicsToggle';
import WeatherPanel from './HUD/WeatherPanel';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';

// ─── MapTiler API Key ──────────────────────────────────────────────────────────
// Must be set before any SDK map is instantiated.
config.apiKey = 'BlEfBgEJM1KTHsL8GhXf';

// ─── Constants ────────────────────────────────────────────────────────────────
const GRAPHICS_STORAGE_KEY = 'paws_path_graphics';

// ─── MapLibre Layer Style Definitions ─────────────────────────────────────────

const hoverFillLayer: LayerProps = {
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

const hoverBorderLayer: LayerProps = {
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

const countryBorderLayer: LayerProps = {
  id: 'countries-border',
  type: 'line',
  source: 'natural-earth',
  paint: {
    'line-color': 'rgba(255,255,255,0.08)',
    'line-width': 0.5,
  },
};

// ─── City Weather Label Layer ─────────────────────────────────────────────────
// Renders the city name and temperature together as a single text block.
// This allows MapLibre's native collision detection to hide both gracefully
// when the map is too crowded, preventing "orphan" temperature numbers.
const cityWeatherLabelLayer: LayerProps = {
  id: 'city-weather-labels',
  type: 'symbol',
  source: 'city-weather-labels',
  minzoom: 4, // Completely hides the layer when zoomed out below level 4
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
    'text-allow-overlap': false,      // MUST be false to prevent orphan numbers
    'text-ignore-placement': false,   // MUST be false to prevent orphan numbers
    'symbol-spacing': 300,
  },
  paint: {
    'text-color': '#FFFFFF',
    'text-halo-color': '#000000',
    'text-halo-width': 1.5,
    'text-halo-blur': 0.5,
  },
};


// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns the persisted graphics tier from localStorage, falling back to an
 * auto-detected tier based on the number of logical CPU cores.
 */
function getOptimalGraphicsTier(): GraphicsTier {
  const saved = localStorage.getItem(GRAPHICS_STORAGE_KEY);
  if (saved === 'low' || saved === 'medium' || saved === 'high') return saved;
  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 4) return 'low';
  if (cores <= 6) return 'medium';
  return 'high';
}

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── High-level state ────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('GLOBE');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mapVariant, setMapVariant] = useState<MapVariant>('satellite');
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');
  const [showWindOverlay, setShowWindOverlay] = useState<boolean>(true);

  // Ref mirror so applyGlobe callbacks read the live weatherLayer value
  const weatherLayerRef = useRef<WeatherLayer>('none');
  weatherLayerRef.current = weatherLayer;

  const previousMapVariant = useRef<'satellite' | 'streets'>('satellite');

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
    handleZoom,
    handleMouseMove,
    handleMouseLeave,
    handleMapClick,
  } = useMapInteractions(
    mapRef,
    viewMode,
    isTransitioning,
    setIsTransitioning,
    GLOBE_VIEW.zoom
  );

  // ── Weather hook ────────────────────────────────────────────────────────────
  // Owns the entire MapTiler weather layer lifecycle + legend canvas rendering.
  const { weatherStatus, cityWeatherLabels } = useWeather(sdkMapRef, weatherLayer, showWindOverlay, graphicsTier, legendCanvasRef);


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

    applyGlobe(); // first load
    map.on('styledata', applyGlobe);
  };

  // ── Drill into Earth ─────────────────────────────────────────────────────────
  const handleDrillIn = useCallback(() => {
    setViewMode('CROSS_SECTION');
  }, []);

  // ── Back to Globe ────────────────────────────────────────────────────────────
  const handleBackToGlobe = useCallback(() => {
    setViewMode('GLOBE');
    setSelectedCountry(null);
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
      if (mapVariant === 'satellite' || mapVariant === 'streets') {
        previousMapVariant.current = mapVariant;
      }
      setMapVariant('dark');
    } else {
      setMapVariant(previousMapVariant.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weatherLayer]);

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
  const mapHidden = viewMode === 'CROSS_SECTION';
  const isInteractiveHover = hoveredCountry ? !!INTERACTIVE_COUNTRIES[hoveredCountry.iso] : false;
  const canDrillIn =
    selectedCountry !== null &&
    currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD &&
    !isTransitioning &&
    viewMode === 'GLOBE';

  // Handler that also keeps `previousMapVariant` ref in sync before switching
  const handleVariantChange = useCallback((variant: MapVariant) => {
    if (variant === 'satellite' || variant === 'streets') {
      previousMapVariant.current = variant;
    }
    setMapVariant(variant);
  }, []);

  const wrapperStyle: CSSProperties =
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
        };

  return (
    <div className="w-screen h-screen relative overflow-hidden" style={wrapperStyle}>

      {/* ── MapLibre Globe ── */}
      <div
        className={[
          'absolute inset-0 transition-opacity',
          mapHidden
            ? 'opacity-0 pointer-events-none duration-700'
            : 'opacity-100 duration-500',
        ].join(' ')}
      >
        <Map
          mapLib={maptilersdk as any}
          ref={mapRef}
          id="globe-map"
          initialViewState={{
            longitude: GLOBE_VIEW.longitude,
            latitude: GLOBE_VIEW.latitude,
            zoom: GLOBE_VIEW.zoom,
            pitch: GLOBE_VIEW.pitch,
            bearing: GLOBE_VIEW.bearing,
          }}
          mapStyle={MAP_STYLES[mapVariant]}
          style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          onLoad={handleMapLoad}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleMapClick}
          onZoom={handleZoom}
          attributionControl={false}
          interactiveLayerIds={['countries-hover-fill']}
          minZoom={0}
          maxPitch={85}
        >
          {/* Natural Earth GeoJSON: country borders + hover layers */}
          <Source
            id="natural-earth"
            type="geojson"
            data="/data/ne_50m_admin_0_countries.json"
            promoteId="ISO_A2"
          >
            <Layer {...countryBorderLayer} />
            <Layer {...hoverFillLayer} />
            <Layer {...hoverBorderLayer} />
          </Source>

          {/* City weather labels — Windy-style stacked name + temperature */}
          {weatherLayer === 'temp' && cityWeatherLabels.features.length > 0 && (
            <Source
              id="city-weather-labels"
              type="geojson"
              data={cityWeatherLabels}
            >
              <Layer {...cityWeatherLabelLayer} />
            </Source>
          )}
        </Map>
      </div>

      {/* ── EarthCrossSection ── */}
      {viewMode === 'CROSS_SECTION' && (
        <EarthCrossSection
          data={VIETNAM_DATA}
          onBackToGlobe={handleBackToGlobe}
        />
      )}

      {/* ── HUD: Top-centre Branding + Style Switcher ── */}
      {viewMode === 'GLOBE' && (
        <StyleSwitcher mapVariant={mapVariant} onVariantChange={handleVariantChange} />
      )}

      {/* ── HUD: Bottom overlays (tooltips, hints, drill button) ── */}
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

      {/* ── HUD: Right-side panel (Graphics + Weather) ── */}
      <div className="absolute top-5 right-5 z-30 flex flex-col items-end gap-2">

        {/* w-48 + overflow-hidden stop the imperatively-injected canvas strip
            (which carries a hard pixel `width` attribute) from blowing out
            the flex container width. */}
        {viewMode === 'GLOBE' && (
          <div className="flex flex-col gap-1.5 bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 shadow-xl w-48 overflow-hidden">
            <GraphicsToggle
              graphicsTier={graphicsTier}
              onGraphicsChange={handleGraphicsChange}
            />
            <WeatherPanel
              weatherLayer={weatherLayer}
              setWeatherLayer={setWeatherLayer}
              graphicsTier={graphicsTier}
              weatherStatus={weatherStatus}
              legendCanvasRef={legendCanvasRef}
              showWindOverlay={showWindOverlay}
              setShowWindOverlay={setShowWindOverlay}
            />
          </div>
        )}

        {/* DEV viewMode badge */}
        <div className={[
          'flex items-center gap-2 backdrop-blur-sm rounded-full px-3 py-1.5 border',
          viewMode === 'GLOBE'
            ? 'bg-gray-900/80 border-gray-700'
            : 'bg-violet-900/80 border-violet-600/50',
        ].join(' ')}>
          <span className={[
            'w-2 h-2 rounded-full animate-pulse',
            viewMode === 'GLOBE' ? 'bg-emerald-400' : 'bg-violet-400',
          ].join(' ')} />
          <span className={[
            'text-xs font-mono',
            viewMode === 'GLOBE' ? 'text-gray-400' : 'text-violet-300',
          ].join(' ')}>
            {viewMode}
          </span>
        </div>
      </div>
    </div>
  );
}