import { useMemo, type ComponentProps, type RefObject } from 'react';
import Map, {
  AttributionControl,
  type MapRef,
  type MapEvent,
  type MapLayerMouseEvent,
  Popup
} from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import type { FeatureCollection } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';

import type { ViewMode } from '../../types';
import type { WeatherLayer } from '../../hooks/useWeather';
import type { MapAsk } from '../../hooks/useLearn';
import type { AskState, useLessonGlobe } from '../../hooks/useLessonGlobe';
import type { XpPopup } from '../../hooks/useXpPopups';
import type { LandmarkSummary } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';
import type { MapVariant } from '../HUD/StyleSwitcher';
import { GLOBE_VIEW, CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';
import { reportMapError, useMapTilerHealth } from '../../utils/mapTilerHealth';
import { transformMapRequest } from '../../config/fallbackStyles';
import { skinStyle } from '../HUD/skin/SkinFrame';
import { buttonPiece, ON_COLOR } from '../HUD/skin/uiSkin';
import GameIcon from '../HUD/skin/GameIcon';
import BaseMapLayers from '../MapLayers/BaseMapLayers';
import ProvincesLayer from '../MapLayers/ProvincesLayer';
import LandmarksLayer, { LANDMARK_LAYER_ID } from '../MapLayers/LandmarksLayer';
import FogOfWarLayer from '../MapLayers/FogOfWarLayer';
import WondersLayer from '../MapLayers/WondersLayer';
import WeatherProbePin from '../MapLayers/WeatherProbePin';
import DensityHeatmapLayer from '../MapLayers/DensityHeatmapLayer';
import ProvinceMarkers from '../MapLayers/ProvinceMarkers';
import LessonPinsLayer from '../learn/globe/LessonPinsLayer';
import MapAskMarkers from '../learn/globe/MapAskMarkers';
import PlateBoundariesLayer from '../learn/globe/PlateBoundariesLayer';

type MapProps = ComponentProps<typeof Map>;
type BaseLayersProps = ComponentProps<typeof BaseMapLayers>;

type Props = {
  mapRef: RefObject<MapRef | null>;
  mapStyle: MapProps['mapStyle'];
  mapVariant: MapVariant;
  viewMode: ViewMode;
  /** Faded out (and not clickable) behind the province cross-section. */
  hidden: boolean;
  onLoad: (evt: MapEvent) => void;
  onClick: (evt: MapLayerMouseEvent) => void;
  onMouseMove: (evt: MapLayerMouseEvent) => void;
  onMouseLeave: MapProps['onMouseLeave'];
  onZoom: MapProps['onZoom'];
  onMoveEnd: MapProps['onMoveEnd'];
  currentZoom: number;

  weatherLayer: WeatherLayer;
  cityWeatherLabels: BaseLayersProps['cityWeatherLabels'];
  weatherMarks: BaseLayersProps['weatherMarks'];
  weatherProbePoint: { lng: number; lat: number } | null;

  selectedCountry: string | null;
  selectedProvince: string | null;
  setSelectedProvince: (slug: string | null) => void;
  provincesGeoJson: FeatureCollection | null;
  showRegions: boolean;
  densityGeoJson: ComponentProps<typeof DensityHeatmapLayer>['densityGeoJson'];

  /** Fog of war: shown once the passport has loaded. */
  passportLoaded: boolean;
  exploredIsos: ComponentProps<typeof FogOfWarLayer>['exploredIsos'];
  fogEnabled: boolean;

  landmarks: LandmarkSummary[];
  stampedLandmarkIds: ComponentProps<typeof LandmarksLayer>['stampedIds'];
  selectedLandmarkId: string | null;
  selectedLandmark: ComponentProps<typeof LandmarksLayer>['selected'];
  landmarkModelShown: boolean;
  onLandmarkSparkle: (l: LandmarkSummary) => void;

  wonders: Wonder[];
  onWonderDiscover: (w: Wonder) => void;
  onWonderOpen: (w: Wonder) => void;

  learnOpen: boolean;
  onOpenLesson: (lessonId: string) => void;
  onStartTour: (lessonId: string, index: number) => void;
  lessonGlobeLayer: ReturnType<typeof useLessonGlobe>['globeLayer'];
  mapAsk: MapAsk | null;
  askState: AskState;

  xpPopups: XpPopup[];
};

/** The MapLibre globe with its sources and layers: provinces, landmarks, wonders, lesson pins and "+XP" chips. */
export default function GlobeMap({
  mapRef, mapStyle, mapVariant, viewMode, hidden,
  onLoad, onClick, onMouseMove, onMouseLeave, onZoom, onMoveEnd, currentZoom,
  weatherLayer, cityWeatherLabels, weatherMarks, weatherProbePoint,
  selectedCountry, selectedProvince, setSelectedProvince, provincesGeoJson, showRegions, densityGeoJson,
  passportLoaded, exploredIsos, fogEnabled,
  landmarks, stampedLandmarkIds, selectedLandmarkId, selectedLandmark, landmarkModelShown, onLandmarkSparkle,
  wonders, onWonderDiscover, onWonderOpen,
  learnOpen, onOpenLesson, onStartTour, lessonGlobeLayer, mapAsk, askState,
  xpPopups,
}: Props) {
  // Free fallback basemaps need their credit shown (MapTiler's is off by design).
  const mapTilerDown = useMapTilerHealth() === 'down';
  const landmarkIsos = useMemo(() => landmarks.map((l) => l.countryIso2), [landmarks]);

  const interactiveLayerIds = useMemo(() => [
    ...(!selectedCountry ? ['countries-hover-fill'] : []),
    ...(selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 ? ['provinces-fill'] : []),
    ...(landmarks.length > 0 ? [LANDMARK_LAYER_ID] : [])
  ], [selectedCountry, currentZoom, landmarks.length]);

  return (
    <div
      className={[
        'absolute inset-0 transition-opacity',
        hidden
          ? 'opacity-0 pointer-events-none duration-700'
          : 'opacity-100 duration-500',
      ].join(' ')}
    >
      {mapStyle && (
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
          mapStyle={mapStyle || "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"}
          style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
          onLoad={onLoad}
          onError={(e) => reportMapError((e.error as { url?: string } | undefined)?.url)}
          transformRequest={transformMapRequest}
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
          onClick={onClick}
          onZoom={onZoom}
          onMoveEnd={onMoveEnd}
          attributionControl={false}
          interactiveLayerIds={viewMode === 'LOBBY' ? [] : interactiveLayerIds}
          minZoom={0}
          maxPitch={85}
          dragPan={viewMode !== 'LOBBY'}
          dragRotate={viewMode !== 'LOBBY'}
          scrollZoom={viewMode !== 'LOBBY'}
          keyboard={viewMode !== 'LOBBY'}
          doubleClickZoom={viewMode !== 'LOBBY'}
          touchZoomRotate={viewMode !== 'LOBBY'}
          touchPitch={viewMode !== 'LOBBY'}
        >
          {/* Free fallback basemaps need their credit (OpenFreeMap / OSM, EOX). */}
          {mapTilerDown && <AttributionControl compact position="bottom-right" />}
          <BaseMapLayers weatherLayer={weatherLayer} cityWeatherLabels={cityWeatherLabels} weatherMarks={weatherMarks} hideCountryHover={!!selectedCountry} />

          {passportLoaded && landmarkIsos.length > 0 && (
            <FogOfWarLayer
              landmarkIsos={landmarkIsos}
              exploredIsos={exploredIsos}
              visible={viewMode === 'GLOBE' && fogEnabled && !selectedCountry}
              tone={mapVariant === 'satellite' || mapVariant === 'dark' ? 'dark' : 'mist'}
            />
          )}

          <ProvincesLayer
            selectedCountry={selectedCountry}
            currentZoom={currentZoom}
            provincesGeoJson={provincesGeoJson}
            selectedProvince={selectedProvince}
            showRegions={showRegions}
          />

          <DensityHeatmapLayer densityGeoJson={densityGeoJson} />

          {viewMode === 'GLOBE' && landmarks.length > 0 && (
            <LandmarksLayer
              landmarks={landmarks}
              stampedIds={stampedLandmarkIds}
              zoom={currentZoom}
              selectedId={selectedLandmarkId}
              selected={selectedLandmark}
              onSparkleClick={onLandmarkSparkle}
              showNames={mapVariant !== 'pixel'}
              selectedModelShown={landmarkModelShown}
            />
          )}

          {viewMode === 'GLOBE' && wonders.length > 0 && (
            <WondersLayer
              wonders={wonders}
              zoom={currentZoom}
              onDiscover={onWonderDiscover}
              onOpen={onWonderOpen}
            />
          )}

          {/* Lesson pins: every place on the lessons' globe tours (hidden while a lesson is open). */}
          {viewMode === 'GLOBE' && !learnOpen && (
            <LessonPinsLayer zoom={currentZoom} onOpenLesson={onOpenLesson} onStartTour={onStartTour} wonders={wonders} />
          )}
          {lessonGlobeLayer === 'plates' && <PlateBoundariesLayer />}
          {mapAsk && <MapAskMarkers question={mapAsk.question} tap={askState.tap} reveal={askState.solved} />}

          <ProvinceMarkers
            selectedCountry={selectedCountry}
            currentZoom={currentZoom}
            provincesGeoJson={provincesGeoJson}
            setSelectedProvince={setSelectedProvince}
            mapRef={mapRef}
          />

          {viewMode === 'GLOBE' && weatherLayer !== 'none' && weatherProbePoint && (
            <WeatherProbePin lng={weatherProbePoint.lng} lat={weatherProbePoint.lat} />
          )}

          {xpPopups.map(popup => (
            <Popup
              key={popup.id}
              longitude={popup.lng}
              latitude={popup.lat}
              closeButton={false}
              closeOnClick={false}
              anchor="bottom"
              className="xp-popup pointer-events-none [&_.maplibregl-popup-content]:!bg-transparent [&_.maplibregl-popup-content]:!p-0 [&_.maplibregl-popup-content]:!shadow-none [&_.maplibregl-popup-tip]:!hidden"
            >
              {/* Decorative gold pack chip; screen readers get the live-region announcement in MapContainer. */}
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1 px-2.5 pb-0.5 pt-0.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)] motion-safe:animate-bounce"
                style={{ ...skinStyle(buttonPiece('yellow', 'rectangle', 'depth_gloss')), color: ON_COLOR.yellow }}
              >
                <GameIcon name="xp" size={22} />
                <span className="font-game text-xl leading-none">+{popup.xp}</span>
                <span className="text-sm font-extrabold leading-none">XP</span>
              </span>
            </Popup>
          ))}
        </Map>
      )}
    </div>
  );
}
