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
import type { ViewMode } from '../types';
import EarthCrossSection from './EarthCrossSection';
import { useGeography } from '../hooks/useGeography';
import ProvinceDetailsPanel from './HUD/ProvinceDetailsPanel';
import { useWeather, type GraphicsTier, type WeatherLayer } from '../hooks/useWeather';
import { useMapInteractions } from '../hooks/useMapInteractions';
import { MAP_STYLES, GLOBE_VIEW, CROSS_SECTION_ZOOM_THRESHOLD, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import GraphicsToggle from './HUD/GraphicsToggle';
import WeatherPanel from './HUD/WeatherPanel';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';
import { earthService } from '../services/earthService';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { teacherService } from '../services/teacherService';
import { WifiOff, Loader2 } from 'lucide-react';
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
// ─── Custom Regional Labels ───────────────────────────────────────────────────

const customLabelsGeoJSON: GeoJSON.FeatureCollection = {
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

const seaLabelLayer: LayerProps = {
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

const islandLabelLayer: LayerProps = {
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


// ─── Helpers ──────────────────────────────────────────────────────────────────

function getFlagEmoji(isoCode: string) {
  if (!isoCode) return '🌍';
  return isoCode.toUpperCase().replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
}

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

          if (isTargetLayer) {
            const existingFilter = layer.filter;
            const filterStr = JSON.stringify(existingFilter || []);
            
            if (filterStr.includes('south china sea')) {
              return;
            }
            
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
            
            if (existingFilter && Array.isArray(existingFilter)) {
              if (existingFilter[0] === 'all') {
                newFilter = [...existingFilter, ...conditions];
              } else {
                newFilter = ['all', existingFilter, ...conditions];
              }
            } else if (existingFilter) {
              newFilter = ['all', existingFilter, ...conditions];
            } else {
              newFilter = ['all', ...conditions];
            }

            layer.filter = newFilter;
          }
        });
        
        setCustomMapStyle(style);
      })
      .catch(err => console.error('Failed to pre-compile map style:', err));
      
    return () => { active = false; };
  }, [mapVariant]);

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
    GLOBE_VIEW.zoom,
    setSelectedProvince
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

  useEffect(() => {
    if (selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 && activeSlug) {
      earthService.getProvincesGeoJson(activeSlug)
        .then(data => setProvincesGeoJson(data))
        .catch(err => console.error("Failed to fetch provinces GeoJSON", err));
    } else {
      setProvincesGeoJson(null);
    }
  }, [selectedCountry, currentZoom, activeSlug]);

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
    map.on('styledata', () => {
      applyGlobe();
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

  // ── Drill into Earth ─────────────────────────────────────────────────────────
  const handleDrillIn = useCallback(() => {
    setViewMode('CROSS_SECTION');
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
        {customMapStyle && (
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
            mapStyle={customMapStyle}
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          onLoad={handleMapLoad}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleMapClick}
          onZoom={handleZoom}
          attributionControl={false}
          interactiveLayerIds={[
            'countries-hover-fill',
            ...(selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 ? ['provinces-fill'] : [])
          ]}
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

          {/* Render province outlines only when a country is selected and zoomed in */}
          {selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 && provincesGeoJson && (
            <Source
              id="provinces"
              type="geojson"
              data={provincesGeoJson}
              generateId={true}
            >
              {/* Filter the GeoJSON features so only provinces matching the selected country ISO code render */}
              <Layer
                id="provinces-fill"
                type="fill"
                source="provinces"
                paint={{
                  'fill-color': '#34d399',
                  'fill-opacity': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    0.4, // Bright green when hovered
                    0.01 // Nearly invisible, but ensures hit-testing works
                  ],
                }}
              />

              <Layer
                id="provinces-border"
                type="line"
                source="provinces"
                paint={{
                  'line-color': '#34d399',
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    3, // Thick border when hovered
                    0.5  // Faint border when not hovered
                  ],
                  'line-opacity': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    1.0,
                    0.2
                  ]
                }}
              />
            </Source>
          )}

          {/* Custom Regional Labels */}
          <Source id="custom-labels" type="geojson" data={customLabelsGeoJSON}>
            <Layer {...seaLabelLayer} />
            <Layer {...islandLabelLayer} />
          </Source>
        </Map>
        )}
      </div>

      {/* Render the details panel conditionally */}
      {viewMode === 'GLOBE' && selectedProvince && (
        <ProvinceDetailsPanel
          provinceSlug={selectedProvince}
          onClose={() => setSelectedProvince(null)}
        />
      )}

      {/* ── EarthCrossSection ── */}
      {viewMode === 'CROSS_SECTION' && (
        <EarthCrossSection
          data={regionData}
          loading={regionLoading}
          entityName={activeCountryName}
          entityFlag={activeFlag}
          onBackToGlobe={handleBackToGlobe}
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