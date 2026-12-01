import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import type { MapRef, MapLayerMouseEvent, MapEvent } from 'react-map-gl/maplibre';
import type { ViewMode } from '../types';

import GeologicalStratification from './GeologicalStratification';
import { provinceCenter, provinceDisplayName, provinceRegion } from '../utils/provinceName';
import ProvinceDetailsPanel from './HUD/ProvinceDetailsPanel';
import { useWeather, type WeatherLayer } from '../hooks/useWeather';
import { useWeatherTimeline } from '../hooks/useWeatherTimeline';
import { useWeatherMarks } from '../hooks/useWeatherMarks';
import { useMapInteractions } from '../hooks/useMapInteractions';
import { useGlobeAutoRotate, useGlobeIdle } from '../hooks/useGlobeAutoRotate';
import { useGlobeMapSetup } from '../hooks/useGlobeMapSetup';
import { useGlobeBackground } from '../hooks/useGlobeBackground';
import { GLOBE_VIEW, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import { asRegionKey, REGION_KEYS } from '../config/crossSectionThemes';
import SettingsDropdown from './HUD/SettingsDropdown';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';
import GameLobbyOverlay from './HUD/GameLobbyOverlay';
import TeacherMonitorPanel from './HUD/TeacherMonitorPanel';
import FollowTeacherBanner from './HUD/FollowTeacherBanner';
import { useTranslation } from 'react-i18next';
import { recordMapDiscovery, fetchUserProgress, type ProgressResponse } from '../services/progressApi';
import { useLocation } from 'react-router-dom';
import { classIdFromState } from '../utils/classNav';
import { useTeacherMonitoring } from '../hooks/useTeacherMonitoring';
import { usePresentationPublisher } from '../hooks/usePresentationPublisher';
import { useFollowTeacherMap } from '../hooks/useFollowTeacherMap';
import { LANDMARK_LAYER_ID } from './MapLayers/LandmarksLayer';
import { WONDER_LAYER_ID } from './MapLayers/WondersLayer';
import { LIVING_ROVERS_LAYER_ID, type LivingCritterKind } from './MapLayers/LivingGlobeLayer';
import {
  LESSON_CLUSTER_LAYER_ID,
  LESSON_PIN_LAYER_ID,
  type LessonPinClickHandler,
} from './learn/globe/LessonPinsLayer';
import { useLandmarks, useLandmark3DView } from '../hooks/useLandmarks';
import { localized, type LandmarkSummary } from '../services/landmarkApi';
import { playSfx } from '../utils/uiSound';
import { emitMaiEvent, isMaiCountryGameActive } from '../utils/maiReactions';
import { useProgressBooks } from '../hooks/useProgressBooks';
import WonderRadar from './HUD/WonderRadar';
import { useWeatherProbe } from '../hooks/useWeatherProbe';
import AvatarPicker from './avatar/AvatarPicker';
import { usePlayerAvatar } from '../hooks/usePlayerAvatar';
import { useGamePrefs } from '../utils/gamePrefs';
import ShopPanel from './shop/ShopPanel';
import ReviewGames, { useReviewGames } from './review/ReviewGames';
import { useLearn } from '../hooks/useLearn';
import type { MapTarget } from '../config/lessons';
import { useLessonGlobe } from '../hooks/useLessonGlobe';
import PlayTimeReminder from './HUD/PlayTimeReminder';
import { usePlayerShop } from '../hooks/usePlayerShop';
import { useMiddleMouseRotate } from '../hooks/useMiddleMouseRotate';
import { useShopHelpers } from '../hooks/useShopHelpers';
import { getFlagEmoji, getSavedMapVariant, saveMapVariant } from '../utils/mapHelpers';
import { useMapStyle } from '../hooks/useMapStyle';
import { usePopulationDensity } from '../hooks/usePopulationDensity';
import { usePlayerProgression } from '../hooks/usePlayerProgression';
import { useXpPopups } from '../hooks/useXpPopups';
import { useCountryProvinces } from '../hooks/useCountryProvinces';
import NPCDialogueBox from './HUD/NPCDialogueBox';
import TutorialOverlay from './tutorial/TutorialOverlay';
import { useTutorial } from '../hooks/useTutorial';
import { useMaiSubject } from '../hooks/useMaiSubject';
import { useLandmarkStamp } from '../hooks/useLandmarkStamp';
import { useWonderHunt } from '../hooks/useWonderHunt';
import { useAuth } from '../context/AuthContext';
import GlobeMap from './map/GlobeMap';
import SpaceBackdrop from './map/SpaceBackdrop';
import OrbitalExplorer from './map/OrbitalExplorer';
import SpaceCelestials from './map/SpaceCelestials';
import GlobeCards from './map/GlobeCards';
import LessonOverlays from './map/LessonOverlays';
import MapPlayerHud from './map/MapPlayerHud';
import ProgressBooks from './map/ProgressBooks';
import GlobeIntro from './map/GlobeIntro';
import PlayFlightTransition, { type FlightPhase } from './map/PlayFlightTransition';
import { WinterAtmosphereOverlay } from './theme/ThemeSelector';
import {
  AtlasBookUnfoldTransition,
  CompassIrisTransition,
  DrillDiveTransition,
  LensShutterTransition,
  type AtlasBookMode,
  type DrillTransitionMode,
} from './transitions/SceneTransitions';

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── Teacher Monitoring Mode (class id in router state, never in the URL) ────
  const location = useLocation();
  const classId = classIdFromState(location.state);

  // ── High-level state ────────────────────────────────────────────────────────
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>(classId ? 'GLOBE' : 'LOBBY');
  const [flightPhase, setFlightPhase] = useState<FlightPhase>('idle');
  const [drillMode, setDrillMode] = useState<DrillTransitionMode>('idle');
  const [lobbyIrisActive, setLobbyIrisActive] = useState(false);
  const [lobbyEntering, setLobbyEntering] = useState(false);
  const [atlasBook, setAtlasBook] = useState<{ mode: AtlasBookMode; runId: number } | null>(null);
  const [lensRipple, setLensRipple] = useState<{ variant: MapVariant; runId: number } | null>(null);
  const flightTimersRef = useRef<number[]>([]);
  const sceneTimersRef = useRef<number[]>([]);
  const clearFlightTimers = useCallback(() => {
    for (const id of flightTimersRef.current) window.clearTimeout(id);
    flightTimersRef.current = [];
  }, []);
  const clearSceneTimers = useCallback(() => {
    for (const id of sceneTimersRef.current) window.clearTimeout(id);
    sceneTimersRef.current = [];
  }, []);
  useEffect(() => () => {
    clearFlightTimers();
    clearSceneTimers();
  }, [clearFlightTimers, clearSceneTimers]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  // The player's last picked style is remembered per device.
  const [chosenVariant, setChosenVariant] = useState<MapVariant>(getSavedMapVariant);
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');
  // Temperature and rain read best on the dark basemap: it's shown while they're on, and the
  // player's own choice comes back when they're turned off.
  const weatherNeedsDark = weatherLayer === 'temp' || weatherLayer === 'precipitation' || weatherLayer === 'pressure';
  const mapVariant: MapVariant = weatherNeedsDark ? 'dark' : chosenVariant;
  const [showWindOverlay, setShowWindOverlay] = useState<boolean>(true);
  /** The globe's Regions view: Vietnam's provinces coloured by natural region. */
  const [showRegions, setShowRegions] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);

  // ── Player Progression State ─────────────────────────────────────────────────
  const { level, xp, maxXp, addXp, setProgress } = usePlayerProgression(1, 0, 1000);
  /** Applies the player's progress as the server sent it back. */
  const applyProgress = useCallback((p: ProgressResponse) => {
    setProgress(p.currentLevel, p.totalXp, p.xpRequiredForNextLevel === -1 ? p.totalXp : p.xpRequiredForNextLevel);
  }, [setProgress]);

  // ── Passport, mastery, advancement + discovery books, titles (players only, not teacher monitoring) ──
  const books = useProgressBooks(user?.id, !!user?.id && !classId, level);
  const { passport, refreshProgressBooks } = books;
  const { refresh: refreshAdvancements } = books.advancements;

  // Level-up fanfare: compare against the level loaded from the server, so login doesn't play it.
  const levelBaselineRef = useRef<number | null>(null);
  useEffect(() => {
    const base = levelBaselineRef.current;
    if (base === null) return;
    if (level > base) {
      playSfx('levelUp', 0.6);
      emitMaiEvent({ type: 'levelUp', level });
    }
    levelBaselineRef.current = level;
  }, [level]);
  const { xpPopups, showXpPopup } = useXpPopups();

  useEffect(() => {
    if (user?.id) {
      fetchUserProgress(user.id)
        .then(progress => {
          levelBaselineRef.current = progress.currentLevel;
          applyProgress(progress);
        })
        .catch(err => console.error("Failed to load user progress:", err));
    }
  }, [user?.id, applyProgress]);

  const { t: tMap, i18n } = useTranslation('mapui');
  // Settings → Game switches (visual only; XP and rewards are unaffected).
  const gamePrefs = useGamePrefs();

  // ── Paw Coins & shop ─────────────────────────────────────────────────────────
  const { shop, shopOpen, setShopOpen, shieldBuys, openShop, handleBuy } = usePlayerShop(!!user?.id && !classId, xp);
  const { refresh: refreshShop, spend: spendHelper } = shop;
  // Memory Trip and Memory Quiz: the lobby's review games.
  const reviewGames = useReviewGames();
  const learn = useLearn();

  const avatar = usePlayerAvatar(user);

  // Tap-the-map weather card (only while a weather layer is on).
  const weatherProbe = useWeatherProbe(i18n.language);
  const { probe: probeWeather, close: closeWeatherProbe } = weatherProbe;
  const changeWeatherLayer = useCallback((layer: WeatherLayer) => {
    setWeatherLayer((prev) => {
      if (prev !== layer) emitMaiEvent({ type: 'weatherLayer', layer });
      return layer;
    });
    if (layer === 'none') closeWeatherProbe();
  }, [closeWeatherProbe]);

  // ── Teacher Monitoring Mode ──────────────────────────────────────────────────
  const monitor = useTeacherMonitoring(classId);

  const customMapStyle = useMapStyle(mapVariant);

  const {
    densityGeoJson,
    isFetchingDensity,
    handleFetchPopulationDensity,
    setDensityGeoJson,
  } = usePopulationDensity(selectedProvince);

  // ── Map refs ────────────────────────────────────────────────────────────────
  // The react-map-gl MapRef — gives us access to the underlying maplibre-gl Map
  const mapRef = useRef<MapRef>(null);
  // Graphics tier, projection and the raw map the weather layers draw on.
  const { graphicsTier, handleGraphicsChange, sdkMapRef, sdkMapForMarks, handleMapLoad } =
    useGlobeMapSetup(mapRef, mapVariant, customMapStyle);

  // Opening intro: tracks the map's load and its first fully drawn frame.
  const [mapLoaded, setMapLoaded] = useState(false);
  const [tilesReady, setTilesReady] = useState(false);
  const onMapLoad = (evt: MapEvent) => {
    handleMapLoad(evt);
    setMapLoaded(true);
    evt.target.once('idle', () => setTilesReady(true));
  };

  // ── Map Interactions Hook ───────────────────────────────────────────────────
  const {
    hoveredCountry,
    selectedCountry,
    setSelectedCountry,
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

  // ── First-run tutorial: Mai shows a new student around (never in class sessions) ──
  const tutorial = useTutorial({
    userId: user?.id,
    enabled: user?.role === 'STUDENT' && !classId,
    viewMode,
    countrySelected: !!selectedCountry,
    provinceSelected: !!selectedProvince,
  });

  // ── Map Discovery Interaction ──────────────────────────────────────────────────
  const handleLayerClick = useCallback(async (event: MapLayerMouseEvent) => {
    if (!user || !user.id || viewMode !== 'GLOBE') return;

    const map = mapRef.current?.getMap();
    if (!map) return;

    const features = map.queryRenderedFeatures(event.point);
    const targetFeature = features.find(f => f.properties?.provinceId && f.properties?.interactableId);

    if (targetFeature) {
      const { provinceId, interactableId } = targetFeature.properties;
      try {
        const progress = await recordMapDiscovery(user.id, {
          provinceId,
          interactableId
        });

        if (progress) {
          // Unique discovery!
          addXp(50);
          showXpPopup(event.lngLat.lng, event.lngLat.lat, 50);
          playSfx('reward');
          refreshProgressBooks();
        } else {
          // Already discovered
          playSfx('pop', 0.25);
        }
      } catch (err) {
        console.error("Failed to record map discovery", err);
      }
    }
  }, [user, viewMode, addXp, showXpPopup, refreshProgressBooks]);

  // ── World landmarks (one iconic landmark per country) ───────────────────────
  const landmarkState = useLandmarks(viewMode === 'GLOBE');
  const { select: selectLandmark, clear: clearLandmark } = landmarkState;

  const landmark3D = useLandmark3DView(mapRef);
  const { exit: exitLandmark3D } = landmark3D;

  // ── Live class: the teacher's camera and selection go to the class ───────────
  const handleTeacherMoveEnd = usePresentationPublisher({
    enabled: !!classId && user?.role === 'TEACHER',
    status: monitor.status,
    publish: monitor.publish,
    mapRef,
    selection: {
      country: selectedCountry,
      province: selectedProvince,
      landmark: landmarkState.selectedId,
      view3d: landmark3D.active,
    },
  });

  const { visit: visitLandmark, clearCardStamp } = passport;
  const closeLandmark = useCallback(() => {
    if (landmark3D.active) exitLandmark3D(true);
    clearLandmark();
    clearCardStamp();
  }, [landmark3D.active, exitLandmark3D, clearLandmark, clearCardStamp]);

  // A landmark the teacher opened on a following student's map: no stamp or XP for it.
  const teacherLandmarkRef = useRef<string | null>(null);

  // Opening a landmark's card stamps the passport (XP + fog lifts on the first visit only).
  const rewards = { applyProgress, showXpPopup, refreshProgressBooks };
  const stampAnnouncement = useLandmarkStamp(landmarkState.detail, user?.id, classId, teacherLandmarkRef, visitLandmark, rewards);

  /** Leave any open landmark (without its zoom-out) before showing a wonder, and vice versa. */
  const leaveLandmark = useCallback(() => {
    if (landmark3D.active) exitLandmark3D(false);
    clearLandmark();
    clearCardStamp();
  }, [landmark3D.active, exitLandmark3D, clearLandmark, clearCardStamp]);

  // ── Hidden wonders (sparkle hunt + radar + 3D terrain reveal) ────────────────
  const { wonders, wonder3D, openWonder, wonderJustFoundXp, closeWonder, showWonder, handleWonderSparkle } =
    useWonderHunt(!!user?.id && !classId, mapRef, leaveLandmark, rewards);
  // Middle-mouse drag rotates/tilts the camera while a landmark or wonder is in 3D.
  useMiddleMouseRotate(mapRef, landmark3D.active || wonder3D.active);

  const flyToLandmark = useCallback((l: LandmarkSummary, zoom: number) => {
    playSfx('whoosh', 0.4);
    mapRef.current?.getMap().flyTo({ center: [l.longitude, l.latitude], zoom, duration: 2200, essential: true });
  }, []);
  const { setPassportOpen } = books;
  const openFromPassport = useCallback((l: LandmarkSummary) => {
    setPassportOpen(false);
    if (landmark3D.active) exitLandmark3D(false);
    teacherLandmarkRef.current = null;
    selectLandmark(l.id);
    flyToLandmark(l, 5);
  }, [setPassportOpen, landmark3D.active, exitLandmark3D, selectLandmark, flyToLandmark]);
  const flyFromPassport = useCallback((l: LandmarkSummary) => {
    setPassportOpen(false);
    // Leave the current landmark: the player has to find the new one on the map.
    if (landmark3D.active) exitLandmark3D(false);
    clearLandmark();
    clearCardStamp();
    flyToLandmark(l, 4);
  }, [setPassportOpen, landmark3D.active, exitLandmark3D, clearLandmark, clearCardStamp, flyToLandmark]);

  // Open a landmark from its gold pin (stamped) or its sparkle (still hidden).
  const openLandmarkAt = useCallback((id: string, lng: number, lat: number) => {
    if (openWonder) closeWonder(false);
    closeWeatherProbe();
    teacherLandmarkRef.current = null;
    selectLandmark(id);
    const map = mapRef.current?.getMap();
    map?.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 5), duration: 1800, essential: true });
  }, [openWonder, closeWonder, closeWeatherProbe, selectLandmark]);

  // ── Live class: a student's map follows the teacher's camera and selection ───
  const { followTeacher, viewLandmarkIn3D, leaveLandmark3D } = useFollowTeacherMap({
    enabled: user?.role === 'STUDENT' && !classId,
    canFollow: viewMode === 'GLOBE',
    mapRef,
    selectedCountry,
    setSelectedCountry,
    selectedProvince,
    setSelectedProvince,
    landmark: landmarkState,
    landmark3D,
    teacherLandmarkRef,
    closeOpenWonder: () => {
      if (openWonder) closeWonder(false);
    },
    clearCardStamp,
  });

  const handleLandmarkSparkle = useCallback((l: LandmarkSummary) => {
    playSfx('reward', 0.4);
    openLandmarkAt(l.id, l.longitude, l.latitude);
  }, [openLandmarkAt]);

  const stampedLandmarkIds = useMemo(() => new Set(passport.stamps.keys()), [passport.stamps]);

  // Shop helpers (Sparkle hint, Wonder whisper): fly near something not found yet.
  const { handleSparkleHint, handleWonderWhisper } = useShopHelpers({
    mapRef,
    landmarks: landmarkState.landmarks,
    stampedLandmarkIds,
    wonders: wonders.wonders,
    spendHelper,
    closeShop: () => setShopOpen(false),
  });

  // ── Lessons on the globe: leave whatever card is open and show the globe (with a weather layer if any) ──
  const showGlobeForLesson = useCallback((weather?: MapTarget['weather']) => {
    clearFlightTimers();
    setFlightPhase('idle');
    leaveLandmark();
    closeWonder(false);
    setSelectedCountry(null);
    setSelectedProvince(null);
    setIsTransitioning(false);
    setViewMode('GLOBE');
    // Weather lessons switch on the matching globe layer (wind, rain or temperature).
    changeWeatherLayer(weather ?? 'none');
  }, [clearFlightTimers, leaveLandmark, closeWonder, setSelectedCountry, setSelectedProvince, setIsTransitioning, changeWeatherLayer]);

  const { askState, answerTap, exploreFromLesson, startLessonTour, goToTourStop, askOnGlobe, globeLayer: lessonGlobeLayer } =
    useLessonGlobe(learn, mapRef, showGlobeForLesson);

  const lessonPinClickRef = useRef<LessonPinClickHandler | null>(null);
  const [critterPopup, setCritterPopup] = useState<{ id: number; lng: number; lat: number; kind: LivingCritterKind } | null>(null);
  const critterTimerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (critterTimerRef.current !== null) window.clearTimeout(critterTimerRef.current);
  }, []);

  const showCritterFact = useCallback((lng: number, lat: number, kind: LivingCritterKind) => {
    if (critterTimerRef.current !== null) window.clearTimeout(critterTimerRef.current);
    setCritterPopup({ id: Date.now(), lng, lat, kind });
    emitMaiEvent({ type: 'critter', kind });
    critterTimerRef.current = window.setTimeout(() => {
      critterTimerRef.current = null;
      setCritterPopup(null);
    }, 3600);
  }, []);

  const onGlobalMapClick = useCallback((evt: MapLayerMouseEvent) => {
    // Answering a lesson question: a tap is the answer, nothing else opens.
    if (answerTap(evt.lngLat.lng, evt.lngLat.lat)) return;
    // Prioritized WebGL symbol clicks: Wonders -> Landmarks -> Lesson Clusters / Pins.
    const wonderFeat = evt.features?.find((f) => f.layer?.id === WONDER_LAYER_ID);
    if (wonderFeat) {
      const code = wonderFeat.properties?.code as string | undefined;
      const w = code ? wonders.wonders.find((x) => x.code === code) : undefined;
      if (w) {
        playSfx('select', 0.4);
        showWonder(w, false);
        return;
      }
    }
    const landmark = evt.features?.find((f) => f.layer?.id === LANDMARK_LAYER_ID);
    if (landmark) {
      const id = landmark.properties?.id as string | undefined;
      const [lng, lat] = (landmark.geometry as GeoJSON.Point).coordinates;
      if (id) openLandmarkAt(id, lng, lat);
      return;
    }
    const lessonFeat = evt.features?.find(
      (f) => f.layer?.id === LESSON_CLUSTER_LAYER_ID || f.layer?.id === LESSON_PIN_LAYER_ID,
    );
    if (lessonFeat) {
      lessonPinClickRef.current?.(lessonFeat);
      return;
    }
    // Weather on: a tap shows the weather at that spot instead of zooming into the country.
    if (weatherLayer !== 'none' && viewMode === 'GLOBE') {
      if (openWonder) closeWonder(false);
      if (landmarkState.selectedId) closeLandmark();
      playSfx('pop', 0.3);
      probeWeather(evt.lngLat.lng, evt.lngLat.lat);
      return;
    }
    // Playful click Easter egg on roaming ocean whales, sailboats, dolphins & hot-air balloons.
    const critterFeat = evt.features?.find(
      (f) => f.layer?.id === LIVING_ROVERS_LAYER_ID && Boolean(f.properties?.kind),
    );
    if (critterFeat && viewMode === 'GLOBE' && !selectedCountry) {
      const kind = critterFeat.properties?.kind as LivingCritterKind;
      const [lng, lat] = (critterFeat.geometry as GeoJSON.Point).coordinates;
      playSfx(kind === 'whale' || kind === 'dolphin' ? 'pop' : 'reward', 0.4);
      showCritterFact(lng, lat, kind);
      return;
    }
    // Mai's "Find This Country!" globe mini-game: evaluate the clicked country without zooming away.
    if (isMaiCountryGameActive() && viewMode === 'GLOBE' && !selectedCountry) {
      const map = mapRef.current;
      if (map?.getLayer('countries-hover-fill')) {
        try {
          const hits = map.queryRenderedFeatures(evt.point, { layers: ['countries-hover-fill'] });
          if (hits.length > 0) {
            const iso = String(hits[0].properties?.ISO_A2_EH ?? '').toUpperCase();
            if (iso && iso !== '-99') {
              const name =
                INTERACTIVE_COUNTRIES[iso]?.name ??
                String(hits[0].properties?.NAME ?? hits[0].properties?.ADMIN ?? iso);
              emitMaiEvent({ type: 'guessCountry', iso, name, lng: evt.lngLat.lng, lat: evt.lngLat.lat });
              return;
            }
          }
        } catch {
          // Style may still be loading; fall through safely.
        }
      }
    }
    handleMapClick(evt);
    handleLayerClick(evt);
  }, [answerTap, handleMapClick, handleLayerClick, openLandmarkAt, openWonder, closeWonder, showWonder, wonders.wonders, weatherLayer, viewMode, landmarkState.selectedId, closeLandmark, probeWeather, selectedCountry, showCritterFact]);

  const onGlobalMouseMove = useCallback((evt: MapLayerMouseEvent) => {
    handleMouseMove(evt);
    const canvas = mapRef.current?.getMap().getCanvas();
    if (!canvas) return;
    if (
      evt.features?.some(
        (f) =>
          f.layer?.id === WONDER_LAYER_ID ||
          f.layer?.id === LANDMARK_LAYER_ID ||
          f.layer?.id === LESSON_CLUSTER_LAYER_ID ||
          f.layer?.id === LESSON_PIN_LAYER_ID ||
          (f.layer?.id === LIVING_ROVERS_LAYER_ID && Boolean(f.properties?.kind)),
      )
    ) {
      canvas.style.cursor = 'pointer';
    } else if (weatherLayer !== 'none' && viewMode === 'GLOBE') {
      // Taps probe the weather, not the country: drop the country "pointer" for the game crosshair.
      canvas.style.cursor = '';
    }
  }, [handleMouseMove, weatherLayer, viewMode]);

  // ── Weather hook ────────────────────────────────────────────────────────────
  // Owns the entire MapTiler weather layer lifecycle + legend canvas rendering.
  const { weatherStatus, cityWeatherLabels, activeLayers } = useWeather(sdkMapRef, weatherLayer, showWindOverlay, graphicsTier);
  // The weather layers' clock (now / forecast) and the arrows and H/L marks drawn from their data.
  const weatherTimeline = useWeatherTimeline(activeLayers, graphicsTier);
  const { t: tWeatherUi } = useTranslation('weather');
  const weatherMarks = useWeatherMarks(
    sdkMapForMarks,
    activeLayers,
    weatherLayer,
    weatherTimeline.time,
    { high: tWeatherUi('legend.pressure.letterHigh'), low: tWeatherUi('legend.pressure.letterLow') },
  );

  // ── Geography ───────────────────────────────────────────────────────────────
  const provincesGeoJson = useCountryProvinces(selectedCountry);
  const selectedMapItem = useMaiSubject(landmarkState.detail, selectedCountry, selectedProvince, provincesGeoJson);

  const handleQuizAnswered = useCallback((result: { correct: boolean; streak: number }) => {
    playSfx(result.correct ? 'correct' : 'wrong', result.correct ? 0.5 : 0.4);
  }, []);
  // Mai's quiz XP is paid (and saved) by the server; show it like any other reward.
  const handleMaiReward = useCallback((progress: ProgressResponse, xpGained: number) => {
    applyProgress(progress);
    const centre = mapRef.current?.getCenter();
    if (centre) showXpPopup(centre.lng, centre.lat, xpGained);
    void refreshAdvancements();
  }, [applyProgress, showXpPopup, refreshAdvancements]);
  // Rewards from the review games and lessons can pay coins too.
  const handleRewardProgress = (progress: ProgressResponse) => {
    applyProgress(progress);
    void refreshAdvancements();
    void refreshShop();
  };

  const activeFlag = selectedCountry ? getFlagEmoji(selectedCountry) : '🌍';

  useEffect(() => {
    if (hasCameraSettled && provincesGeoJson) {
      // The fly-in ends when both the camera and the province shapes are ready (two async sources).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsTransitioning(false);
    }
  }, [hasCameraSettled, provincesGeoJson, setIsTransitioning]);

  useEffect(() => {
    if (viewMode === 'LOBBY') {
      // Many paths lead back to the lobby (Home, session end, logout...): reset the map here once.
      setSelectedCountry(null);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedProvince(null);
      // A fly-in cut short by leaving must not keep blocking country clicks next time.
      setIsTransitioning(false);
      if (mapRef.current) {
        mapRef.current.getMap().flyTo({
          center: [GLOBE_VIEW.longitude, GLOBE_VIEW.latitude],
          zoom: 1.5,
          pitch: GLOBE_VIEW.pitch,
          bearing: GLOBE_VIEW.bearing,
          duration: 1500,
          essential: true,
        });
      }
    }
  }, [viewMode, setSelectedCountry, setIsTransitioning]);

  // ── Auto-rotate the globe in LOBBY mode, or gently after 10s of idling on the zoomed-out globe ──
  const lobbySpin = viewMode === 'LOBBY' && flightPhase === 'idle' && !reviewGames.anyOpen && !learn.open;
  const canIdleSpin =
    viewMode === 'GLOBE' &&
    graphicsTier !== 'low' &&
    currentZoom < 3.4 &&
    !selectedCountry &&
    !hoveredCountry &&
    !isTransitioning &&
    !landmarkState.selectedId &&
    !openWonder &&
    !learn.open &&
    !reviewGames.anyOpen &&
    !shopOpen &&
    weatherLayer === 'none';
  const globeIdleSpin = useGlobeIdle(canIdleSpin, 10_000);
  useGlobeAutoRotate(mapRef, lobbySpin || globeIdleSpin, lobbySpin ? 2 : 0.85);

  // ── Mai Companion Live Event Emitters (country, province, landmark, wonder, stamp, weather, idle) ──
  const prevCountryRef = useRef<string | null>(null);
  useEffect(() => {
    if (selectedCountry && selectedCountry !== prevCountryRef.current && viewMode === 'GLOBE') {
      const name = INTERACTIVE_COUNTRIES[selectedCountry]?.name ?? selectedCountry;
      emitMaiEvent({ type: 'country', iso: selectedCountry, name });
    }
    prevCountryRef.current = selectedCountry;
  }, [selectedCountry, viewMode]);

  const prevProvinceRef = useRef<string | null>(null);
  useEffect(() => {
    if (selectedProvince && selectedProvince !== prevProvinceRef.current) {
      const name = provinceDisplayName(selectedProvince, provincesGeoJson);
      emitMaiEvent({ type: 'province', name });
    }
    prevProvinceRef.current = selectedProvince;
  }, [selectedProvince, provincesGeoJson]);

  const prevLandmarkIdRef = useRef<string | null>(null);
  useEffect(() => {
    const d = landmarkState.detail;
    if (d && d.id !== prevLandmarkIdRef.current) {
      emitMaiEvent({ type: 'landmark', name: localized(i18n.language, d.nameVi, d.nameEn) });
    }
    prevLandmarkIdRef.current = d?.id ?? null;
  }, [landmarkState.detail, i18n.language]);

  const prevWonderCodeRef = useRef<string | null>(null);
  useEffect(() => {
    if (openWonder && openWonder.code !== prevWonderCodeRef.current) {
      emitMaiEvent({
        type: 'wonder',
        name: localized(i18n.language, openWonder.nameVi, openWonder.nameEn),
        newlyFound: Boolean(wonderJustFoundXp),
      });
    }
    prevWonderCodeRef.current = openWonder?.code ?? null;
  }, [openWonder, wonderJustFoundXp, i18n.language]);

  const prevStampRef = useRef<unknown>(null);
  useEffect(() => {
    if (passport.cardStamp && passport.cardStamp !== prevStampRef.current) {
      const d = landmarkState.detail;
      const name = d
        ? localized(i18n.language, d.nameVi, d.nameEn)
        : (selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.name ?? selectedCountry : '');
      if (name) emitMaiEvent({ type: 'stamp', name });
    }
    prevStampRef.current = passport.cardStamp;
  }, [passport.cardStamp, landmarkState.detail, selectedCountry, i18n.language]);

  const prevProbeRef = useRef<unknown>(null);
  useEffect(() => {
    if (weatherProbe.status === 'ok' && weatherProbe.data && weatherProbe.data !== prevProbeRef.current) {
      prevProbeRef.current = weatherProbe.data;
      emitMaiEvent({
        type: 'weatherProbe',
        tempC: weatherProbe.data.temperature,
        windKmh: weatherProbe.data.windSpeed,
        rainMm: weatherProbe.data.rainRate,
        place: weatherProbe.place ?? undefined,
      });
    }
  }, [weatherProbe.status, weatherProbe.data, weatherProbe.place]);

  useEffect(() => {
    if (!globeIdleSpin) return;
    emitMaiEvent({ type: 'globeIdle' });
    const interval = window.setInterval(() => {
      if (!document.hidden) emitMaiEvent({ type: 'globeIdle' });
    }, 26_000);
    return () => window.clearInterval(interval);
  }, [globeIdleSpin]);

  const handleCountryGameWin = useCallback((iso: string) => {
    const country = INTERACTIVE_COUNTRIES[iso];
    if (!country) return;
    mapRef.current?.getMap().flyTo({
      center: country.coordinates,
      zoom: 3.1,
      pitch: 15,
      bearing: 0,
      duration: 1400,
      essential: true,
    });
  }, []);

  const handleBuyWithCheer = useCallback(async (code: Parameters<typeof handleBuy>[0]) => {
    await handleBuy(code);
    emitMaiEvent({ type: 'shopBuy' });
  }, [handleBuy]);

  // ── Play Now from Lobby (Explorer Biplane fly-across → staggered Globe HUD reveal) ──
  // Intentionally runs as an essential one-shot transition on explicit click (matching MapLibre's
  // `flyTo({ essential: true })`), so Windows `MinAnimate=0` users still see the plane sweep.
  const handlePlayNow = useCallback(() => {
    if (flightPhase !== 'idle') return;

    const flyGlobe = () => {
      mapRef.current?.flyTo({
        center: [GLOBE_VIEW.longitude, GLOBE_VIEW.latitude],
        zoom: GLOBE_VIEW.zoom,
        pitch: GLOBE_VIEW.pitch,
        bearing: GLOBE_VIEW.bearing,
        duration: 2000,
        essential: true,
      });
    };

    if (viewMode !== 'LOBBY') {
      setViewMode('GLOBE');
      flyGlobe();
      return;
    }

    clearFlightTimers();
    setFlightPhase('flying');
    playSfx('whoosh', 0.55);
    flyGlobe();

    // Mid-flight: swap Lobby out for the zooming Globe behind the plane & cloud bank.
    const tSwap = window.setTimeout(() => {
      setViewMode('GLOBE');
      playSfx('mapOpen', 0.4);
    }, 480);

    // Plane clears center: mount and reveal all Globe HUD features with staggered motion.
    const tReveal = window.setTimeout(() => {
      setFlightPhase('revealing');
    }, 960);

    // Plane exits off top-right & HUD finishes settling: unmount transition cleanly.
    const tDone = window.setTimeout(() => {
      setFlightPhase('idle');
      flightTimersRef.current = [];
    }, 1620);

    flightTimersRef.current = [tSwap, tReveal, tDone];
  }, [clearFlightTimers, flightPhase, viewMode]);

  const showGlobeHud = viewMode === 'GLOBE' && flightPhase !== 'flying';
  const revealHud = flightPhase === 'revealing';

  // ── Look Forward into Province (Vertical Drill-Pod Borehole Plunge) ──────────
  const handleLookForward = useCallback(() => {
    if (drillMode !== 'idle') return;
    clearSceneTimers();
    setDrillMode('dive');
    playSfx('whoosh', 0.52);
    const tSwap = window.setTimeout(() => {
      setViewMode('PROVINCE_STRATIGRAPHY');
      playSfx('stamp', 0.42);
    }, 430);
    const tDone = window.setTimeout(() => {
      setDrillMode('idle');
    }, 1120);
    sceneTimersRef.current = [tSwap, tDone];
  }, [clearSceneTimers, drillMode]);

  // ── Back from province stratification (Vertical Sky-Shaft Ascent) ────────────
  const handleBackFromStratigraphy = useCallback(() => {
    if (drillMode !== 'idle') return;
    clearSceneTimers();
    setDrillMode('ascend');
    playSfx('whoosh', 0.48);
    const tSwap = window.setTimeout(() => {
      setViewMode('GLOBE');
    }, 420);
    const tDone = window.setTimeout(() => {
      setDrillMode('idle');
    }, 1060);
    sceneTimersRef.current = [tSwap, tDone];
  }, [clearSceneTimers, drillMode]);

  // ── Return to Lobby (Radial Brass Compass Rose Aperture) ─────────────────────
  const handleReturnToLobby = useCallback((afterSwitch?: () => void) => {
    clearFlightTimers();
    clearSceneTimers();
    setFlightPhase('idle');
    setDrillMode('idle');
    setLobbyIrisActive(true);
    playSfx('mapOpen', 0.45);
    const tSwap = window.setTimeout(() => {
      afterSwitch?.();
      setViewMode('LOBBY');
      setLobbyEntering(true);
    }, 380);
    const tIrisDone = window.setTimeout(() => {
      setLobbyIrisActive(false);
    }, 940);
    const tLobbyDone = window.setTimeout(() => {
      setLobbyEntering(false);
    }, 1120);
    sceneTimersRef.current = [tSwap, tIrisDone, tLobbyDone];
  }, [clearFlightTimers, clearSceneTimers]);

  // ── 3D Hardcover Atlas Book Unfold (Learn, Memory Trip, Memory Quiz) ─────────
  const atlasTimerRef = useRef<number | null>(null);
  const triggerAtlasBook = useCallback((mode: AtlasBookMode) => {
    if (atlasTimerRef.current !== null) window.clearTimeout(atlasTimerRef.current);
    setAtlasBook((prev) => ({ mode, runId: (prev?.runId ?? 0) + 1 }));
    atlasTimerRef.current = window.setTimeout(() => {
      atlasTimerRef.current = null;
      setAtlasBook(null);
    }, 760);
  }, []);

  const openLearnHomeWithBook = useCallback(() => {
    triggerAtlasBook('learn');
    learn.openHome();
  }, [learn, triggerAtlasBook]);

  const openLearnLessonWithBook = useCallback((lessonId: string) => {
    triggerAtlasBook('learn');
    learn.openLesson(lessonId);
  }, [learn, triggerAtlasBook]);

  const openReviewTripWithBook = useCallback(() => {
    triggerAtlasBook('review');
    reviewGames.openTrip();
  }, [reviewGames, triggerAtlasBook]);

  const openReviewQuizWithBook = useCallback(() => {
    triggerAtlasBook('quiz');
    reviewGames.openQuiz();
  }, [reviewGames, triggerAtlasBook]);

  const lensTimerRef = useRef<number | null>(null);
  const triggerLensRipple = useCallback((variant: MapVariant) => {
    if (lensTimerRef.current !== null) window.clearTimeout(lensTimerRef.current);
    setLensRipple((prev) => ({ variant, runId: (prev?.runId ?? 0) + 1 }));
    lensTimerRef.current = window.setTimeout(() => {
      lensTimerRef.current = null;
      setLensRipple(null);
    }, 560);
  }, []);

  useEffect(() => () => {
    if (atlasTimerRef.current !== null) window.clearTimeout(atlasTimerRef.current);
    if (lensTimerRef.current !== null) window.clearTimeout(lensTimerRef.current);
  }, []);

  // ── Derived UI state ─────────────────────────────────────────────────────────
  const isInteractiveHover = hoveredCountry ? !!INTERACTIVE_COUNTRIES[hoveredCountry.iso] : false;

  const toggleRegions = useCallback(() => setShowRegions((on) => !on), []);
  // Natural regions of the open country's provinces, in legend order (none: no Regions button).
  const presentRegions = useMemo(() => {
    const found = new Set((provincesGeoJson?.features ?? []).map((f) => asRegionKey(f.properties?.region)));
    return REGION_KEYS.filter((key) => found.has(key));
  }, [provincesGeoJson]);

  // The player's pick is saved, and shown again once a dark-basemap weather layer is turned off.
  const handleVariantChange = useCallback((variant: MapVariant) => {
    // Lock the manual style switcher while weather layers are active
    if (weatherNeedsDark) return;
    if (variant !== chosenVariant) {
      triggerLensRipple(variant);
      emitMaiEvent({ type: 'mapStyle', variant });
    }
    saveMapVariant(variant);
    setChosenVariant(variant);
  }, [weatherNeedsDark, chosenVariant, triggerLensRipple]);

  const handleCloseProvinceDetails = useCallback(() => {
    setSelectedProvince(null);
    setDensityGeoJson(null);
  }, [setDensityGeoJson]);

  const globeBackground = useGlobeBackground(mapVariant, shop.state?.equippedBackground);

  // Student in a live class: in the lobby under its top bar, on the globe in the right-hand column
  const followBanner = followTeacher.live && (viewMode === 'LOBBY' || viewMode === 'GLOBE') ? (
    <FollowTeacherBanner
      inLobby={viewMode === 'LOBBY'}
      teacherAway={followTeacher.teacherAway}
      optedOut={followTeacher.optedOut}
      onJoin={() => {
        followTeacher.followAgain();
        handlePlayNow();
      }}
      onOptOut={followTeacher.optOut}
      onFollowAgain={followTeacher.followAgain}
    />
  ) : null;

  return (
    <div className={`game-map w-screen h-screen relative overflow-clip ${mapVariant === 'pixel' ? 'pixel-globe' : ''}`} style={globeBackground}>

      {/* ── Living Cosmic Space Backdrop ── */}
      <SpaceBackdrop
        mapVariant={mapVariant}
        equippedBackground={shop.state?.equippedBackground}
        ambient={graphicsTier !== 'low'}
        hidden={viewMode === 'PROVINCE_STRATIGRAPHY'}
      />

      {/* ── True 3D Orbiting Explorer Airship & Satellite (back arc behind Earth) ── */}
      <OrbitalExplorer
        layer="back"
        visible={(viewMode === 'GLOBE' || viewMode === 'LOBBY') && currentZoom < 3.4 && !selectedCountry && mapVariant !== 'dark'}
        ambient={graphicsTier !== 'low'}
      />

      {/* ── MapLibre Globe ── */}
      <GlobeMap
        mapRef={mapRef}
        mapStyle={customMapStyle}
        mapVariant={mapVariant}
        viewMode={viewMode}
        hidden={viewMode === 'PROVINCE_STRATIGRAPHY'}
        onLoad={onMapLoad}
        onClick={onGlobalMapClick}
        onMouseMove={onGlobalMouseMove}
        onMouseLeave={handleMouseLeave}
        onZoom={handleZoom}
        onMoveEnd={handleTeacherMoveEnd}
        currentZoom={currentZoom}
        weatherLayer={weatherLayer}
        cityWeatherLabels={cityWeatherLabels}
        weatherMarks={weatherMarks}
        weatherProbePoint={weatherProbe.point}
        selectedCountry={selectedCountry}
        selectedProvince={selectedProvince}
        setSelectedProvince={setSelectedProvince}
        provincesGeoJson={provincesGeoJson}
        showRegions={showRegions}
        densityGeoJson={densityGeoJson}
        passportLoaded={passport.loaded}
        exploredIsos={passport.exploredIsos}
        fogEnabled={passport.fogEnabled}
        landmarks={landmarkState.landmarks}
        stampedLandmarkIds={stampedLandmarkIds}
        selectedLandmarkId={landmarkState.selectedId}
        selectedLandmark={landmarkState.detail}
        landmarkModelShown={landmark3D.hasModel}
        onLandmarkSparkle={handleLandmarkSparkle}
        wonders={wonders.wonders}
        onWonderDiscover={handleWonderSparkle}
        ambient={graphicsTier !== 'low'}
        learnOpen={learn.open}
        onOpenLesson={learn.openLesson}
        onStartTour={startLessonTour}
        lessonPinClickRef={lessonPinClickRef}
        lessonGlobeLayer={lessonGlobeLayer}
        mapAsk={learn.mapAsk}
        askState={askState}
        xpPopups={gamePrefs.xpPopups ? xpPopups : []}
        critterPopup={critterPopup}
      />

      {/* ── True 3D Orbiting Explorer Airship & Satellite (front arc in front of Earth) ── */}
      <OrbitalExplorer
        layer="front"
        visible={(viewMode === 'GLOBE' || viewMode === 'LOBBY') && currentZoom < 3.4 && !selectedCountry && mapVariant !== 'dark'}
        ambient={graphicsTier !== 'low'}
      />

      {/* ── Clickable Cosmic Friends (Crescent Moon, Ringed Saturn, Golden Wishing Star) ── */}
      <SpaceCelestials
        mapVariant={mapVariant}
        equippedBackground={shop.state?.equippedBackground}
        visible={viewMode === 'GLOBE' && currentZoom < 3.4 && !selectedCountry && !learn.open && !reviewGames.anyOpen && !shopOpen}
        ambient={graphicsTier !== 'low'}
      />

      {/* Render the details panel conditionally (side-slide field folio entrance) */}
      {viewMode === 'GLOBE' && selectedProvince && (
        <div key={selectedProvince} className="contents pft-essential tr-card-folio">
          <ProvinceDetailsPanel
            provinceSlug={selectedProvince}
            provinceName={provinceDisplayName(selectedProvince, provincesGeoJson)}
            countrySlug={selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.slug : null}
            graphicsTier={graphicsTier}
            night={mapVariant === 'dark'}
            onClose={handleCloseProvinceDetails}
            onLookForward={handleLookForward}
            onPopulationClick={handleFetchPopulationDensity}
            onClearDensity={() => setDensityGeoJson(null)}
            isFetchingDensity={isFetchingDensity}
            densityLoaded={densityGeoJson !== null}
          />
        </div>
      )}

      {/* ── Game Lobby Overlay ── */}
      {viewMode === 'LOBBY' && !classId && (
        <GameLobbyOverlay
          onPlayNow={handlePlayNow}
          exiting={flightPhase !== 'idle'}
          entering={lobbyEntering}
          username={user?.username || user?.fullName}
          avatarSrc={avatar.src}
          onAvatarClick={user?.id ? avatar.openPicker : undefined}
          coins={shop.state?.balance}
          onOpenShop={shop.state ? openShop : undefined}
          avatarFrame={shop.state?.equippedFrame}
          avatarHat={shop.state?.equippedHat}
          petAccessory={shop.state?.equippedPet}
          wornBadge={shop.state?.equippedBadge}
          dailyRefreshKey={shieldBuys}
          level={level}
          title={books.titles.equipped}
          onOpenTitles={books.openTitles}
          onOpenReview={user?.id ? openReviewTripWithBook : undefined}
          onOpenQuiz={user?.id ? openReviewQuizWithBook : undefined}
          onOpenLearn={openLearnHomeWithBook}
          reviewRefreshKey={reviewGames.refreshKey}
          promptsPaused={tutorial.active || tutorial.pending}
          eventsEnabled={!!user?.id}
          onShopChanged={() => void shop.refresh()}
          onProgress={(progress) => {
            applyProgress(progress);
            void refreshAdvancements();
          }}
        />
      )}

      {/* ── Healthy play: break reminders and the parent's daily limit (not in class sessions) ── */}
      {!classId && (
        <PlayTimeReminder
          userId={user?.id}
          active={viewMode === 'GLOBE' || reviewGames.anyOpen || learn.open}
          onBreak={() => {
            handleReturnToLobby(() => {
              reviewGames.close();
              learn.close();
            });
          }}
        />
      )}

      {/* ── Memory Trip and Memory Quiz (reviews of the player's own finds) ── */}
      <ReviewGames games={reviewGames} onExplore={handlePlayNow} onProgress={handleRewardProgress} />

      {/* ── Learn panel: geology lessons, and their tours and questions on the globe ── */}
      <LessonOverlays
        learn={learn}
        loggedIn={!!user?.id}
        onExploreMap={exploreFromLesson}
        onStartTour={startLessonTour}
        onAskOnMap={askOnGlobe}
        onProgress={handleRewardProgress}
        onTourStep={goToTourStop}
        askState={askState}
      />

      {/* ── GeologicalStratification (province-level) ── */}
      {viewMode === 'PROVINCE_STRATIGRAPHY' && selectedProvince && (
        <GeologicalStratification
          provinceSlug={selectedProvince}
          provinceName={provinceDisplayName(selectedProvince, provincesGeoJson)}
          center={provinceCenter(selectedProvince, provincesGeoJson)}
          countryFlag={activeFlag}
          region={provinceRegion(selectedProvince, provincesGeoJson)}
          onBack={handleBackFromStratigraphy}
          onLearnLayers={() => openLearnLessonWithBook('earth-layers')}
          onInteract={async (itemId) => {
            if (user?.id) {
              try {
                await recordMapDiscovery(user.id, { provinceId: selectedProvince, interactableId: itemId });
                console.log("Discovery saved. Dispatching map-discovery event...");
                window.dispatchEvent(new CustomEvent('map-discovery'));
                addXp(15);
                refreshProgressBooks();
              } catch (err) {
                console.warn('Item already discovered or network error', err);
                throw err;
              }
            } else {
              // Guest fallback
              addXp(15);
            }
          }}
        />
      )}

      {/* ── HUD: Top-centre Branding + Style Switcher ── */}
      {showGlobeHud && (
        <div className={revealHud ? 'contents pft-essential pft-hud-top' : 'contents'}>
          <StyleSwitcher
            mapVariant={mapVariant}
            onVariantChange={handleVariantChange}
            regions={presentRegions.length > 0 ? { on: showRegions, onToggle: toggleRegions, present: presentRegions } : undefined}
            graphicsTier={graphicsTier}
          />
        </div>
      )}

      {/* ── HUD: Teacher Monitoring Mode (Top Left) ── */}
      {classId && (
        <TeacherMonitorPanel
          monitorStatus={monitor.status}
          monitorEvents={monitor.events}
          monitorError={monitor.monitorError}
          endingSession={monitor.endingSession}
          onStop={monitor.stop}
        />
      )}

      {/* ── HUD: Student in a live class, lobby (under the top bar) ── */}
      {viewMode === 'LOBBY' && flightPhase === 'idle' && followBanner}

      {/* ── HUD: Bottom overlays (tooltips, hints, drill button) ── */}
      {viewMode !== 'LOBBY' && flightPhase !== 'flying' && (
        <div className={revealHud ? 'contents pft-essential pft-hud-bottom' : 'contents'}>
          <MapOverlays
            viewMode={viewMode}
            hoveredCountry={hoveredCountry}
            selectedCountry={selectedCountry}
            isTransitioning={isTransitioning}
            isInteractiveHover={isInteractiveHover}
            interactiveCountries={INTERACTIVE_COUNTRIES}
            weatherMode={weatherLayer !== 'none'}
            // With a weather layer on, the weather panel shows the "tap the map" hint.
            hideIdleHint={!!weatherProbe.point || weatherLayer !== 'none'}
            night={mapVariant === 'dark'}
            ambient={graphicsTier !== 'low'}
          />
        </div>
      )}

      {/* ── HUD: Right-side panel (Graphics + Weather) ── */}
      <div className={`absolute right-3 top-[144px] z-[60] flex flex-col items-end gap-2 sm:right-16 sm:top-4 ${revealHud ? 'pft-essential pft-hud-right' : ''}`}>

        {/* Student in a live class, globe: top right on wide screens, under the player HUD on phones */}
        {showGlobeHud && followBanner}

        {showGlobeHud && (
          <SettingsDropdown
            graphicsTier={graphicsTier}
            onGraphicsChange={handleGraphicsChange}
            weatherLayer={weatherLayer}
            setWeatherLayer={changeWeatherLayer}
            weatherStatus={weatherStatus}
            showWindOverlay={showWindOverlay}
            setShowWindOverlay={setShowWindOverlay}
            onReturnToLobby={() => handleReturnToLobby()}
            fogEnabled={passport.fogEnabled}
            onFogChange={passport.setFog}
            onReplayTutorial={user?.role === 'STUDENT' && !classId ? () => {
              handleReturnToLobby(() => tutorial.replay());
            } : undefined}
          />
        )}
      </div>

      {/* ── Screen-reader announcement for the decorative "+50 XP" map chips ── */}
      <p className="sr-only" role="status" aria-live="polite">
        {xpPopups.length > 0 && (
          <span key={xpPopups[xpPopups.length - 1].id}>{tMap('xp.gained', { xp: xpPopups[xpPopups.length - 1].xp })}</span>
        )}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {stampAnnouncement}
      </p>

      {/* Mai's tutorial; her chat box waits until it's over (then opens to take questions). */}
      {tutorial.visible && tutorial.step && flightPhase !== 'flying' && (
        <TutorialOverlay
          step={tutorial.step}
          number={tutorial.number}
          total={tutorial.total}
          onNext={tutorial.step.id === 'play' ? handlePlayNow : tutorial.next}
          onSkip={tutorial.skip}
          onFinish={tutorial.finish}
        />
      )}

      {viewMode !== 'LOBBY' && flightPhase !== 'flying' && (
        <>
          {!tutorial.active && (
            <div className={revealHud ? 'contents pft-essential pft-hud-bottom' : 'contents'}>
              <NPCDialogueBox
                selectedMapItem={selectedMapItem}
                selectedCountry={selectedCountry}
                night={mapVariant === 'dark'}
                ambient={graphicsTier !== 'low'}
                onQuizAnswered={handleQuizAnswered}
                onReward={handleMaiReward}
                onCountryGameWin={handleCountryGameWin}
              />
            </div>
          )}
          {!classId && viewMode !== 'PROVINCE_STRATIGRAPHY' && (
            <div className={revealHud ? 'contents pft-essential pft-hud-left' : 'contents'}>
              <MapPlayerHud
                books={books}
                shop={shop}
                onOpenShop={openShop}
                avatarSrc={avatar.src}
                onAvatarClick={user?.id ? avatar.openPicker : undefined}
                name={user?.fullName || user?.username || 'Nguyễn Trần Gia Bảo'}
                level={level}
                xp={xp}
                maxXp={maxXp}
                landmarkTotal={landmarkState.landmarks.length}
                onOpenLearn={openLearnHomeWithBook}
                onRefreshWonders={() => void wonders.refresh()}
                onSparkleHint={() => void handleSparkleHint()}
                onWonderWhisper={() => void handleWonderWhisper()}
                night={mapVariant === 'dark'}
                ambient={graphicsTier !== 'low'}
              />
            </div>
          )}
        </>
      )}

      {/* ── The open landmark or wonder, and the weather cards ── */}
      {viewMode === 'GLOBE' && (
        <GlobeCards
          landmark={landmarkState}
          landmark3D={landmark3D}
          stamp={passport.cardStamp}
          onCloseLandmark={closeLandmark}
          onLandmarkView3D={viewLandmarkIn3D}
          onLandmarkExit3D={leaveLandmark3D}
          wonder={openWonder}
          wonderJustFoundXp={wonderJustFoundXp}
          wonder3D={wonder3D}
          onCloseWonder={() => closeWonder(true)}
          weatherLayer={weatherLayer}
          weatherProbe={weatherProbe}
          weatherTimeline={weatherTimeline}
          graphicsTier={graphicsTier}
          night={mapVariant === 'dark'}
          onOpenLesson={openLearnLessonWithBook}
        />
      )}
      <ShopPanel
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        state={shop.state}
        avatarSrc={avatar.src}
        onBuy={handleBuyWithCheer}
        onEquip={shop.equip}
        onUseHelper={viewMode === 'GLOBE'
          ? (code) => void (code === 'SPARKLE_HINT' ? handleSparkleHint() : handleWonderWhisper())
          : undefined}
      />
      {avatar.pickerOpen && (
        <AvatarPicker
          current={avatar.code}
          fallbackSeed={avatar.fallbackSeed}
          onSave={avatar.save}
          onClose={avatar.closePicker}
        />
      )}
      {showGlobeHud && wonders.tracked && (
        <WonderRadar wonder={wonders.tracked} mapRef={mapRef} onStop={() => wonders.setTracked(null)} />
      )}

      {/* ── Progress books: passport, mastery, advancements, discoveries, titles ── */}
      <ProgressBooks
        books={books}
        landmarks={landmarkState.landmarks}
        wonders={wonders.wonders}
        trackedWonder={wonders.tracked}
        onTrackWonder={wonders.setTracked}
        onOpenLandmark={openFromPassport}
        onFlyToLandmark={flyFromPassport}
        onVisitWonder={(w) => showWonder(w, true)}
        onProgress={applyProgress}
        showToasts={!classId}
        toastsMuted={!gamePrefs.achievementPopups}
      />

      <WinterAtmosphereOverlay lowGraphics={graphicsTier === 'low'} />

      <LensShutterTransition
        variant={lensRipple?.variant ?? null}
        runId={lensRipple?.runId ?? 0}
        lowGraphics={graphicsTier === 'low'}
      />

      <PlayFlightTransition phase={flightPhase} lowGraphics={graphicsTier === 'low'} />

      <DrillDiveTransition
        mode={drillMode}
        provinceName={selectedProvince ? provinceDisplayName(selectedProvince, provincesGeoJson) : undefined}
        lowGraphics={graphicsTier === 'low'}
      />

      <CompassIrisTransition active={lobbyIrisActive} lowGraphics={graphicsTier === 'low'} />

      <AtlasBookUnfoldTransition
        mode={atlasBook?.mode ?? null}
        runId={atlasBook?.runId ?? 0}
        lowGraphics={graphicsTier === 'low'}
      />

      <GlobeIntro styleReady={!!customMapStyle} mapLoaded={mapLoaded} tilesReady={tilesReady} />
    </div>
  );
}
