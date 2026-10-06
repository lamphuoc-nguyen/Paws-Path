import { lazy, Suspense, useState, useRef, useCallback, useEffect, useMemo, type CSSProperties } from 'react';
import Map, {
  AttributionControl,
  type MapRef,
  type MapEvent,
  type MapLayerMouseEvent,
  Popup
} from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import type { FilterSpecification, LayerSpecification, MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
import type { FeatureCollection } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';
// Type only: the MapTiler SDK and weather layers load on demand (utils/maptilerWeather.ts).
import type { Map as MaptilerMap } from '@maptiler/sdk';
import { MAPTILER_KEY } from '../config/maptiler';
import { maptilerSessionId } from '../utils/maptilerWeather';
import type { ViewMode } from '../types';

import GeologicalStratification from './GeologicalStratification';
import { provinceCenter, provinceDisplayName } from '../utils/provinceName';
import ProvinceDetailsPanel from './HUD/ProvinceDetailsPanel';
import { useWeather, type GraphicsTier, type WeatherLayer } from '../hooks/useWeather';
import { useWeatherTimeline } from '../hooks/useWeatherTimeline';
import { useWeatherMarks } from '../hooks/useWeatherMarks';
import WeatherPanel from './HUD/WeatherPanel';
import { useMapInteractions } from '../hooks/useMapInteractions';
import { GLOBE_VIEW, CROSS_SECTION_ZOOM_THRESHOLD, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import SettingsDropdown from './HUD/SettingsDropdown';
import StyleSwitcher, { type MapVariant } from './HUD/StyleSwitcher';
import MapOverlays from './HUD/MapOverlays';
import PlayerHud from './PlayerHud';
import GameLobbyOverlay from './HUD/GameLobbyOverlay';
import TeacherMonitorPanel from './HUD/TeacherMonitorPanel';
import FollowTeacherBanner from './HUD/FollowTeacherBanner';
import TitleBook from './titles/TitleBook';
import { useTitles } from '../hooks/useTitles';
import { useToast } from './ui/Toast';
import { useTranslation } from 'react-i18next';
import { earthService } from '../services/earthService';
import { recordMapDiscovery, fetchUserProgress, type ProgressResponse } from '../services/progressApi';
import { useLocation, useNavigate } from 'react-router-dom';
import { classIdFromState } from '../utils/classNav';
import { teacherService } from '../services/teacherService';
import { useStompMonitoring, type ClassMapSelection } from '../hooks/useStompMonitoring';
import { usePresentationPublisher } from '../hooks/usePresentationPublisher';
import { useFollowTeacher } from '../hooks/useFollowTeacher';
import { skinStyle } from './HUD/skin/SkinFrame';
import { buttonPiece, ON_COLOR } from './HUD/skin/uiSkin';
import GameIcon from './HUD/skin/GameIcon';
import BaseMapLayers from './MapLayers/BaseMapLayers';
import ProvincesLayer from './MapLayers/ProvincesLayer';
import LandmarksLayer, { LANDMARK_LAYER_ID } from './MapLayers/LandmarksLayer';
import LandmarkCard from './HUD/LandmarkCard';
import { useLandmarks, useLandmark3DView } from '../hooks/useLandmarks';
import FogOfWarLayer from './MapLayers/FogOfWarLayer';
import PassportBook from './passport/PassportBook';
import { usePassport } from '../hooks/usePassport';
import { PASSPORT_STAMP_XP } from '../services/passportApi';
import type { LandmarkSummary } from '../services/landmarkApi';
import { playSfx } from '../utils/uiSound';
import MasteryPanel from './mastery/MasteryPanel';
import { useMastery } from '../hooks/useMastery';
import { claimableCount } from '../services/masteryApi';
import AdvancementBook from './books/AdvancementBook';
import AdvancementToast from './books/AdvancementToast';
import DiscoveryBook from './books/DiscoveryBook';
import { useAdvancements } from '../hooks/useAdvancements';
import type { Advancement } from '../services/booksApi';
import WondersLayer from './MapLayers/WondersLayer';
import { GLOBE_BACKGROUNDS } from '../config/globeBackgrounds';
import { landmarkColor } from '../config/landmarkColors';
import { landmarkModel } from '../config/landmarkModels';
import WonderCard from './HUD/WonderCard';
import WonderRadar from './HUD/WonderRadar';
import WeatherProbeCard from './HUD/WeatherProbeCard';
import WeatherProbePin from './MapLayers/WeatherProbePin';
import { useWeatherProbe } from '../hooks/useWeatherProbe';
import AvatarPicker from './avatar/AvatarPicker';
import { useMyAvatar } from '../hooks/useMyAvatar';
import { avatarUri, useAvatarStylesVersion } from '../utils/avatar';
import { useGamePrefs } from '../utils/gamePrefs';
import ShopPanel from './shop/ShopPanel';
import ReviewGames, { useReviewGames } from './review/ReviewGames';
import { useLearn } from '../hooks/useLearn';
// The Learn panel is opened on demand: keep it (and its lessons) out of the main bundle.
const LearnPanel = lazy(() => import('./learn/LearnPanel'));
import { LESSON_FOR_WEATHER, LESSON_FOR_WONDER } from '../config/lessons';
import type { MapTarget } from '../config/lessons';
import PlayTimeReminder from './HUD/PlayTimeReminder';
import { useShop } from '../hooks/useShop';
import type { ShopItemCode } from '../services/shopApi';
import { useWonders, useWonder3D } from '../hooks/useWonders';
import { useMiddleMouseRotate } from '../hooks/useMiddleMouseRotate';
import { useShopHelpers } from '../hooks/useShopHelpers';
import type { Wonder } from '../services/wondersApi';
import DensityHeatmapLayer from './MapLayers/DensityHeatmapLayer';
import ProvinceMarkers from './MapLayers/ProvinceMarkers';
import { getFlagEmoji, getOptimalGraphicsTier, getSavedMapVariant, GRAPHICS_STORAGE_KEY, saveMapVariant } from '../utils/mapHelpers';
import { useMapStyle } from '../hooks/useMapStyle';
import { reportMapError, useMapTilerHealth } from '../utils/mapTilerHealth';
import { transformMapRequest } from '../config/fallbackStyles';
import { PIXEL_RATIO } from '../config/kidStyles';
import { usePopulationDensity } from '../hooks/usePopulationDensity';
import { usePlayerProgression } from '../hooks/usePlayerProgression';
import NPCDialogueBox from './HUD/NPCDialogueBox';
import TutorialOverlay from './tutorial/TutorialOverlay';
import { useTutorial } from '../hooks/useTutorial';
import { useProvinceGeoData } from '../hooks/useProvinceGeoData';
import { useAuth } from '../context/AuthContext';

// ─── MapContainer ──────────────────────────────────────────────────────────────

export default function MapContainer() {
  // ── Teacher Monitoring Mode (class id in router state, never in the URL) ────
  const location = useLocation();
  const navigate = useNavigate();
  const classId = classIdFromState(location.state);

  // ── High-level state ────────────────────────────────────────────────────────
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>(classId ? 'GLOBE' : 'LOBBY');
  const [isTransitioning, setIsTransitioning] = useState(false);
  // The player's last picked style is remembered per device.
  const [chosenVariant, setChosenVariant] = useState<MapVariant>(getSavedMapVariant);
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>('none');
  // The raw map, as state so the weather marks hook re-runs once the map exists.
  const [sdkMapForMarks, setSdkMapForMarks] = useState<Parameters<typeof useWeatherMarks>[0]>(null);
  // Temperature and rain read best on the dark basemap: it's shown while they're on, and the
  // player's own choice comes back when they're turned off.
  const weatherNeedsDark = weatherLayer === 'temp' || weatherLayer === 'precipitation' || weatherLayer === 'pressure';
  const mapVariant: MapVariant = weatherNeedsDark ? 'dark' : chosenVariant;
  const [showWindOverlay, setShowWindOverlay] = useState<boolean>(true);
  /** The globe's Regions view: Vietnam's provinces coloured by natural region. */
  const [showRegions, setShowRegions] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  /** The selected country's provinces, tagged with the country they belong to. */
  const [loadedProvinces, setLoadedProvinces] = useState<{ slug: string; data: FeatureCollection } | null>(null);

  // ── Player Progression State ─────────────────────────────────────────────────
  const { level, xp, maxXp, addXp, setProgress } = usePlayerProgression(1, 0, 1000);

  // ── Passport stamps + fog of war (players only, not teacher monitoring) ──────
  const passport = usePassport(!!user?.id && !classId);
  const [passportOpen, setPassportOpen] = useState(false);

  // ── Mastery tracks ───────────────────────────────────────────────────────────
  const mastery = useMastery(!!user?.id && !classId);
  const { refresh: refreshMastery } = mastery;
  const [masteryOpen, setMasteryOpen] = useState(false);
  const { t: tMastery } = useTranslation('mastery');

  // ── Advancement + discovery books ────────────────────────────────────────────
  const [advancementToasts, setAdvancementToasts] = useState<Advancement[]>([]);
  const advancements = useAdvancements(user?.id, !!user?.id && !classId, (fresh) =>
    setAdvancementToasts((q) => [...q, ...fresh])
  );
  const { refresh: refreshAdvancements } = advancements;
  const [advancementsOpen, setAdvancementsOpen] = useState(false);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const { t: tBooks } = useTranslation('books');
  const shiftAdvancementToast = useCallback(() => setAdvancementToasts((q) => q.slice(1)), []);
  /** Anything that can move progress (stamps, discoveries, claims) refreshes both trackers. */
  const refreshProgressBooks = useCallback(() => {
    void refreshMastery();
    void refreshAdvancements();
  }, [refreshMastery, refreshAdvancements]);

  // ── Titles (danh hiệu) ───────────────────────────────────────────────────────
  const masteryState = mastery.state;
  const titles = useTitles(user?.id, level, {
    stamps: passport.loaded ? passport.stampCount : null,
    discoveries: masteryState?.tracks.find((tr) => tr.code === 'RESEARCHER')?.value ?? null,
    medals: masteryState ? masteryState.tracks.reduce((n, tr) => n + tr.tiers.filter((x) => x.claimed).length, 0) : null,
  });
  const { loadStats: loadTitleStats } = titles;
  const [titlesOpen, setTitlesOpen] = useState(false);
  const toast = useToast();
  const { t: tTitles } = useTranslation('titles');
  useEffect(() => {
    void loadTitleStats();
  }, [loadTitleStats]);
  const openTitles = useCallback(() => {
    setTitlesOpen(true);
    playSfx('bookOpen');
    void loadTitleStats();
  }, [loadTitleStats]);
  // Level-up fanfare: compare against the level loaded from the server, so login doesn't play it.
  const levelBaselineRef = useRef<number | null>(null);
  useEffect(() => {
    const base = levelBaselineRef.current;
    if (base === null) return;
    if (level > base) playSfx('levelUp', 0.6);
    levelBaselineRef.current = level;
  }, [level]);
  const [xpPopups, setXpPopups] = useState<Array<{ id: number; lng: number; lat: number; xp: number }>>([]);
  const showXpPopup = useCallback((lng: number, lat: number, xpAmount: number) => {
    const popup = { id: Date.now(), lng, lat, xp: xpAmount };
    setXpPopups(prev => [...prev, popup]);
    setTimeout(() => setXpPopups(prev => prev.filter(p => p.id !== popup.id)), 2000);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchUserProgress(user.id)
        .then(progress => {
          levelBaselineRef.current = progress.currentLevel;
          const newMax = progress.xpRequiredForNextLevel === -1 ? progress.totalXp : progress.xpRequiredForNextLevel;
          setProgress(progress.currentLevel, progress.totalXp, newMax);
        })
        .catch(err => console.error("Failed to load user progress:", err));
    }
  }, [user?.id, setProgress]);

  // ── Province Geo Data ────────────────────────────────────────────────────────
  const { data: provinceGeoData } = useProvinceGeoData(selectedProvince);

  // ── Filter Caching Ref ───────────────────────────────────────────────────────
  const originalFiltersRef = useRef<Record<string, unknown>>({});

  // ── Teacher Monitoring Mode ──────────────────────────────────────────────────
  const [endingSession, setEndingSession] = useState(false);
  // i18n key (namespace `mapui`) of the last stop-session error, if any.
  const [monitorError, setMonitorError] = useState<string | null>(null);
  const { t: tMap, i18n } = useTranslation('mapui');
  // Settings → Game switches (visual only; XP and rewards are unaffected).
  const gamePrefs = useGamePrefs();

  // ── Paw Coins & shop ─────────────────────────────────────────────────────────
  const shop = useShop(!!user?.id && !classId);
  const { refresh: refreshShop, spend: spendHelper, buy: buyShopItem } = shop;
  const { t: tShop } = useTranslation('shop');
  const [shopOpen, setShopOpen] = useState(false);
  const [shieldBuys, setShieldBuys] = useState(0);
  const openShop = useCallback(() => {
    playSfx('bookOpen');
    setShopOpen(true);
    void refreshShop();
  }, [refreshShop]);
  // Memory Trip and Memory Quiz: the lobby's review games.
  const reviewGames = useReviewGames();
  const learn = useLearn();
  const { close: closeLearn } = learn;
  const handleBuy = useCallback(async (code: ShopItemCode) => {
    await buyShopItem(code);
    if (code === 'STREAK_SHIELD') setShieldBuys((n) => n + 1); // the lobby's daily panel shows shields
  }, [buyShopItem]);
  // Coins are paid together with XP on the server: refresh the balance whenever XP goes up.
  useEffect(() => {
    if (xp > 0) void refreshShop();
  }, [xp, refreshShop]);

  // DiceBear avatar (drawn locally; only "style:seed" is saved).
  const myAvatar = useMyAvatar(!!user?.id);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const avatarFallbackSeed = user?.fullName || user?.username || 'Guest';
  // The avatar's style artwork loads on demand; the version bumps (and this recomputes) when it arrives.
  const avatarStylesVersion = useAvatarStylesVersion();
  const avatarSrc = useMemo(
    () => avatarUri(myAvatar.code, avatarFallbackSeed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myAvatar.code, avatarFallbackSeed, avatarStylesVersion]
  );
  const openAvatarPicker = useCallback(() => setAvatarPickerOpen(true), []);

  // Tap-the-map weather card (only while a weather layer is on).
  const weatherProbe = useWeatherProbe(i18n.language);
  const { probe: probeWeather, close: closeWeatherProbe } = weatherProbe;
  const changeWeatherLayer = useCallback((layer: WeatherLayer) => {
    setWeatherLayer(layer);
    if (layer === 'none') closeWeatherProbe();
  }, [closeWeatherProbe]);

  // Live STOMP connection to the presentation channel. Only active when classId
  // is present. Cleanup on unmount deactivates the socket so the backend's
  // SessionDisconnectEvent fires for the teacher's connection.
  const { status: monitorStatus, events: monitorEvents, publish: publishToClass } = useStompMonitoring(classId);

  const handleStopMonitoring = async () => {
    if (!classId) return;
    setEndingSession(true);
    setMonitorError(null);
    try {
      await teacherService.endSession(classId);
      // Navigating unmounts MapContainer -> useStompMonitoring cleanup closes the socket.
      navigate('/teacher-dashboard');
    } catch (err) {
      console.error('Failed to end session:', err);
      setMonitorError('monitor.stopError');
      setEndingSession(false);
    }
  };

  const customMapStyle = useMapStyle(mapVariant);
  // Free fallback basemaps need their credit shown (MapTiler's is off by design).
  const mapTilerDown = useMapTilerHealth() === 'down';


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
  useEffect(() => {
    weatherLayerRef.current = weatherLayer;
  }, [weatherLayer]);

  // ── Graphics Tier: lazy init reads localStorage / hardware once ─────────────
  const [graphicsTier, setGraphicsTier] = useState<GraphicsTier>(getOptimalGraphicsTier);

  // Ref mirror so applyGlobe (closed inside handleMapLoad) always reads the
  // current tier without being part of the closure's capture list.
  const graphicsTierRef = useRef<GraphicsTier>(graphicsTier);
  useEffect(() => {
    graphicsTierRef.current = graphicsTier;
  }, [graphicsTier]);

  const handleGraphicsChange = useCallback((tier: GraphicsTier) => {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, tier);
    setGraphicsTier(tier);
  }, []);

  // ── Map refs ────────────────────────────────────────────────────────────────
  // The react-map-gl MapRef — gives us access to the underlying maplibre-gl Map
  const mapRef = useRef<MapRef>(null);

  // Pixel globe: draw the map at a fraction of the screen resolution; CSS upscales it with
  // nearest-neighbour (.pixel-globe in index.css) so every map pixel becomes a chunky block.
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    map.setPixelRatio(mapVariant === 'pixel' ? PIXEL_RATIO : window.devicePixelRatio || 1);
  }, [mapVariant, customMapStyle]);

  // Ref to the @maptiler/sdk Map instance — required by weather layer onAdd()
  // because TileLayer.onAdd(map: MapSDK, ...) calls SDK-specific methods that
  // don't exist on a plain maplibre-gl Map instance.
  const sdkMapRef = useRef<MaptilerMap | null>(null);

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
    status: monitorStatus,
    publish: publishToClass,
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
  const [stampAnnouncement, setStampAnnouncement] = useState('');
  const { t: tPassport } = useTranslation('passport');
  const openedLandmark = landmarkState.detail;
  useEffect(() => {
    if (!openedLandmark || !user?.id || classId) return;
    if (teacherLandmarkRef.current === openedLandmark.id) return;
    let cancelled = false;
    visitLandmark(openedLandmark.id)
      .then((result) => {
        if (cancelled || !result?.newStamp) return;
        const p = result.progress;
        setProgress(p.currentLevel, p.totalXp, p.xpRequiredForNextLevel === -1 ? p.totalXp : p.xpRequiredForNextLevel);
        showXpPopup(openedLandmark.longitude, openedLandmark.latitude, result.xpAwarded);
        playSfx('stamp', 0.6);
        playSfx('reward', 0.35);
        const name = i18n.language.startsWith('vi') && openedLandmark.nameVi ? openedLandmark.nameVi : openedLandmark.nameEn;
        setStampAnnouncement(tPassport('card.announce', { name, xp: result.xpAwarded }));
        refreshProgressBooks();
      })
      .catch((err) => console.warn('Passport stamp failed', err));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stamp once per opened landmark
  }, [openedLandmark?.id, user?.id, classId]);

  // ── Hidden wonders (sparkle hunt + radar + 3D terrain reveal) ────────────────
  const wonders = useWonders(!!user?.id && !classId);
  const wonder3D = useWonder3D(mapRef);
  const { exit: exitWonder3D, enter: enterWonder3D } = wonder3D;
  // Middle-mouse drag rotates/tilts the camera while a landmark or wonder is in 3D.
  useMiddleMouseRotate(mapRef, landmark3D.active || wonder3D.active);
  const [openWonder, setOpenWonder] = useState<Wonder | null>(null);
  const [wonderJustFoundXp, setWonderJustFoundXp] = useState<number | null>(null);
  const { t: tWonders } = useTranslation('wonders');
  const { t: tLearn } = useTranslation('learn');

  /** Leave any open landmark (without its zoom-out) before showing a wonder, and vice versa. */
  const leaveLandmark = useCallback(() => {
    if (landmark3D.active) exitLandmark3D(false);
    clearLandmark();
    clearCardStamp();
  }, [landmark3D.active, exitLandmark3D, clearLandmark, clearCardStamp]);
  const closeWonder = useCallback((zoomOut = true) => {
    if (wonder3D.active) exitWonder3D(zoomOut);
    setOpenWonder(null);
    setWonderJustFoundXp(null);
  }, [wonder3D.active, exitWonder3D]);

  const showWonder = useCallback((w: Wonder, in3D: boolean) => {
    leaveLandmark();
    setOpenWonder(w);
    if (in3D) {
      playSfx('whoosh', 0.4);
      enterWonder3D(w);
    }
  }, [leaveLandmark, enterWonder3D]);

  const { discover: discoverWonder } = wonders;
  const handleWonderSparkle = useCallback((w: Wonder) => {
    discoverWonder(w.code)
      .then((result) => {
        const p = result.progress;
        if (result.newFind) {
          setProgress(p.currentLevel, p.totalXp, p.xpRequiredForNextLevel === -1 ? p.totalXp : p.xpRequiredForNextLevel);
          showXpPopup(w.longitude, w.latitude, result.xpAwarded);
          playSfx('levelUp', 0.6);
          const name = i18n.language.startsWith('vi') ? result.wonder.nameVi : result.wonder.nameEn;
          toast.success(tWonders('discoveredToast', { name }));
          refreshProgressBooks();
        }
        setWonderJustFoundXp(result.xpAwarded);
        showWonder(result.wonder, true);
      })
      .catch(() => {
        playSfx('error', 0.4);
        toast.error(tWonders('discoverError'));
      });
  }, [discoverWonder, setProgress, showXpPopup, i18n.language, toast, tWonders, refreshProgressBooks, showWonder]);

  const flyToLandmark = useCallback((l: LandmarkSummary, zoom: number) => {
    playSfx('whoosh', 0.4);
    mapRef.current?.getMap().flyTo({ center: [l.longitude, l.latitude], zoom, duration: 2200, essential: true });
  }, []);
  const openFromPassport = useCallback((l: LandmarkSummary) => {
    setPassportOpen(false);
    if (landmark3D.active) exitLandmark3D(false);
    teacherLandmarkRef.current = null;
    selectLandmark(l.id);
    flyToLandmark(l, 5);
  }, [landmark3D.active, exitLandmark3D, selectLandmark, flyToLandmark]);
  const flyFromPassport = useCallback((l: LandmarkSummary) => {
    setPassportOpen(false);
    // Leave the current landmark: the player has to find the new one on the map.
    if (landmark3D.active) exitLandmark3D(false);
    clearLandmark();
    clearCardStamp();
    flyToLandmark(l, 4);
  }, [landmark3D.active, exitLandmark3D, clearLandmark, clearCardStamp, flyToLandmark]);
  const landmarkIsos = useMemo(() => landmarkState.landmarks.map((l) => l.countryIso2), [landmarkState.landmarks]);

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
  // The camera comes with the same message, so selecting here never flies anywhere.
  const [teacher3D, setTeacher3D] = useState(false);
  const applyTeacherSelection = (s: ClassMapSelection) => {
    if (s.country !== selectedCountry) setSelectedCountry(s.country);
    if (s.province !== selectedProvince) setSelectedProvince(s.province);
    if (s.landmark && s.landmark !== landmarkState.selectedId) {
      if (openWonder) closeWonder(false);
      teacherLandmarkRef.current = s.landmark;
      selectLandmark(s.landmark);
    } else if (!s.landmark && landmarkState.selectedId) {
      if (landmark3D.active) exitLandmark3D(false);
      clearLandmark();
      clearCardStamp();
    }
    setTeacher3D(s.view3d);
  };
  const followTeacher = useFollowTeacher({
    enabled: user?.role === 'STUDENT' && !classId,
    canFollow: viewMode === 'GLOBE',
    mapRef,
    applySelection: applyTeacherSelection,
  });
  const followingTeacher = followTeacher.live && !followTeacher.optedOut && viewMode === 'GLOBE';

  // The teacher's 3D view: show the same model and buildings here (once the landmark's details
  // have loaded). Only the layers: the camera, orbit included, already follows the teacher.
  const { enter: enterLandmark3D } = landmark3D;
  const teacher3DShownRef = useRef<string | null>(null);
  useEffect(() => {
    if (!followingTeacher) return;
    const d = landmarkState.detail;
    const want = teacher3D && d ? d.id : null;
    const shown = landmark3D.active ? teacher3DShownRef.current : null;
    if (want === shown) return;
    if (landmark3D.active) exitLandmark3D(false);
    teacher3DShownRef.current = want;
    if (want && d) {
      enterLandmark3D(d.longitude, d.latitude, landmarkColor(d.wikidataId, d.categoryEn), landmarkModel(d.wikidataId), false);
    }
  }, [followingTeacher, teacher3D, landmarkState.detail, landmark3D.active, enterLandmark3D, exitLandmark3D]);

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

  const onGlobalMapClick = useCallback((evt: MapLayerMouseEvent) => {
    const landmark = evt.features?.find((f) => f.layer?.id === LANDMARK_LAYER_ID);
    if (landmark) {
      const id = landmark.properties?.id as string | undefined;
      const [lng, lat] = (landmark.geometry as GeoJSON.Point).coordinates;
      if (id) openLandmarkAt(id, lng, lat);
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
    handleMapClick(evt);
    handleLayerClick(evt);
  }, [handleMapClick, handleLayerClick, openLandmarkAt, openWonder, closeWonder, weatherLayer, viewMode, landmarkState.selectedId, closeLandmark, probeWeather]);

  const onGlobalMouseMove = useCallback((evt: MapLayerMouseEvent) => {
    handleMouseMove(evt);
    const canvas = mapRef.current?.getMap().getCanvas();
    if (!canvas) return;
    if (evt.features?.some((f) => f.layer?.id === LANDMARK_LAYER_ID)) {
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

  // ── Geography Hook ──────────────────────────────────────────────────────────
  // IT MUST LOOK EXACTLY LIKE THIS:
  const activeSlug = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.slug : null;
  // Only the selected country's provinces count; another country's stay cached until replaced.
  const provincesGeoJson = selectedCountry && activeSlug && loadedProvinces?.slug === activeSlug ? loadedProvinces.data : null;
  const activeCountryName = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.name || selectedCountry : '';

  const selectedMapItem = useMemo(() => {
    // A selected world landmark takes priority so Mai can talk about it.
    if (landmarkState.detail) {
      const d = landmarkState.detail;
      return { name: d.nameEn, type: 'Landmark', description: d.descriptionEn || `${d.nameEn}, ${d.countryNameEn}` };
    }
    if (selectedProvince && provinceGeoData?.details) {
      const provinceName = provinceDisplayName(selectedProvince, provincesGeoJson);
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
  }, [selectedProvince, provinceGeoData, provincesGeoJson, selectedCountry, activeCountryName, landmarkState.detail]);

  const handleQuizAnswered = useCallback((result: { correct: boolean; streak: number }) => {
    playSfx(result.correct ? 'correct' : 'wrong', result.correct ? 0.5 : 0.4);
  }, []);
  // Mai's quiz XP is paid (and saved) by the server; show it like any other reward.
  const handleMaiReward = useCallback((progress: ProgressResponse, xpGained: number) => {
    const newMax = progress.xpRequiredForNextLevel === -1 ? progress.totalXp : progress.xpRequiredForNextLevel;
    setProgress(progress.currentLevel, progress.totalXp, newMax);
    const centre = mapRef.current?.getCenter();
    if (centre) showXpPopup(centre.lng, centre.lat, xpGained);
    void refreshAdvancements();
  }, [setProgress, showXpPopup, refreshAdvancements]);


  const activeFlag = selectedCountry ? getFlagEmoji(selectedCountry) : '🌍';
  useEffect(() => {
    if (!selectedCountry || !activeSlug || loadedProvinces?.slug === activeSlug) return;
    let cancelled = false;
    earthService.getProvincesGeoJson(activeSlug)
      .then((data: FeatureCollection) => {
        if (!cancelled) setLoadedProvinces({ slug: activeSlug, data });
      })
      .catch(err => console.error("Failed to fetch provinces GeoJSON", err));
    return () => {
      cancelled = true;
    };
  }, [selectedCountry, activeSlug, loadedProvinces?.slug]);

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
      const forbiddenWords = ['south china sea', 'sansha', 'nansha', 'paracel', 'spratly', 'xisha'];
      const textProperties = ['name:en', 'name', 'name:latin', 'name_en', 'name_int', 'name:nonlatin'];

      const conditions: unknown[] = [];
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

      style.layers.forEach((layer: LayerSpecification) => {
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

        const textField = (layer.layout as Record<string, unknown> | undefined)?.['text-field'];
        if (!textField) return;
        const textStr = JSON.stringify(textField);
        if (!textStr.includes('name')) return;

        // Remember the layer's own filter. Read it from the map each time: a style switch can
        // replace a layer without a 'style.load' (diffed styles), so a cached value may belong to
        // the previous style. Only when the current filter is already ours (it contains the
        // forbidden-words check) do we fall back to the cached original.
        let current: unknown;
        try {
          current = map.getFilter(layer.id);
        } catch {
          return; // layer may not be ready yet
        }
        const isOurs = Array.isArray(current) && current[0] === 'case' && JSON.stringify(current).includes('south china sea');
        if (!isOurs) originalFiltersRef.current[layer.id] = current ?? null;

        const convertOldToNew = (f: unknown): unknown => {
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

        let newFilter: unknown[];
        if (baseFilter && Array.isArray(baseFilter)) {
          newFilter = ['all', baseFilter, ...conditions];
        } else {
          newFilter = ['all', ...conditions];
        }

        // Force MapLibre to parse this strictly as a new expression
        const finalFilter = ['case', newFilter, true, false];

        try {
          map.setFilter(layer.id, finalFilter as FilterSpecification);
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
    map.on('click', (e: MapMouseEvent) => {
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

  // ── Auto-rotate the globe in LOBBY mode ──────────────────────────────────────
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    // Paused while Memory Trip / Memory Quiz cover the screen (no point redrawing a hidden globe).
    const spinning = viewMode === 'LOBBY' && !reviewGames.anyOpen && !learn.open;
    const rotateGlobe = (time: number) => {
      const map = mapRef.current;
      if (map && spinning) {
        const dt = time - lastTime;
        lastTime = time;
        const degreesPerSecond = 2;
        const deltaLng = (degreesPerSecond * dt) / 1000;
        const currentCenter = map.getCenter();
        map.jumpTo({ center: [currentCenter.lng + deltaLng, currentCenter.lat] });
      }
      animationFrameId = requestAnimationFrame(rotateGlobe);
    };

    if (spinning) {
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(rotateGlobe);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [viewMode, reviewGames.anyOpen, learn.open]);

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



  const weatherLessonId = LESSON_FOR_WEATHER[weatherLayer];
  const weatherLesson = weatherLessonId ? { title: tLearn(`lessons.${weatherLessonId}.title`), open: () => learn.openLesson(weatherLessonId) } : undefined;

  // ── "Explore on the map" from a lesson: leave whatever is open and fly to the place ──
  const exploreFromLesson = useCallback((target: MapTarget) => {
    closeLearn();
    leaveLandmark();
    closeWonder(false);
    setSelectedCountry(null);
    setSelectedProvince(null);
    setIsTransitioning(false);
    setViewMode('GLOBE');
    // Weather lessons switch on the matching globe layer (wind, rain or temperature).
    changeWeatherLayer(target.weather ?? 'none');
    playSfx('whoosh', 0.4);
    mapRef.current?.getMap().flyTo({ center: [target.lng, target.lat], zoom: target.zoom, pitch: 0, bearing: 0, duration: 3000, essential: true });
  }, [closeLearn, leaveLandmark, closeWonder, setSelectedCountry, setSelectedProvince, setIsTransitioning, changeWeatherLayer]);

  // ── Look Forward into Province (province-level stratification) ───────────────
  const handleLookForward = useCallback(() => {
    setViewMode('PROVINCE_STRATIGRAPHY');
  }, []);

  // ── Back from province stratification ────────────────────────────────────────
  const handleBackFromStratigraphy = useCallback(() => {
    setViewMode('GLOBE');
  }, []);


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
  const mapHidden = viewMode === 'PROVINCE_STRATIGRAPHY';
  const isInteractiveHover = hoveredCountry ? !!INTERACTIVE_COUNTRIES[hoveredCountry.iso] : false;

  const toggleRegions = useCallback(() => setShowRegions((on) => !on), []);

  // The player's pick is saved, and shown again once a dark-basemap weather layer is turned off.
  const handleVariantChange = useCallback((variant: MapVariant) => {
    // Lock the manual style switcher while weather layers are active
    if (weatherNeedsDark) return;

    saveMapVariant(variant);
    setChosenVariant(variant);
  }, [weatherNeedsDark]);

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
        : mapVariant === 'cartoon'
          ? {
            // Bright storybook sky around the globe.
            background: 'radial-gradient(circle at center, #f0fbff 0%, #8fdcff 45%, #3a8ee6 100%)',
            transition: 'background 0.6s ease',
          }
          : mapVariant === 'pixel'
            ? {
              // Night sky with chunky pixel stars.
              backgroundColor: '#1d2260',
              backgroundImage:
                'linear-gradient(#fff 0 0), linear-gradient(#fde68a 0 0), linear-gradient(#fff 0 0), linear-gradient(#93c5fd 0 0)',
              backgroundSize: '4px 4px, 4px 4px, 4px 4px, 4px 4px',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '12% 18%, 78% 12%, 64% 82%, 22% 70%',
              imageRendering: 'pixelated',
              transition: 'background-color 0.6s ease',
            }
            : {
          background: 'radial-gradient(circle at center, #c5e1eb 0%, #4a729c 40%, #243b55 100%)',
          transition: 'background 0.6s ease',
        }
  ), [mapVariant]);
  // A sky bought in the shop replaces the map style's own background.
  const equippedBackground = shop.state?.equippedBackground;
  const globeBackground: CSSProperties = useMemo(
    () => (equippedBackground ? { ...GLOBE_BACKGROUNDS[equippedBackground], transition: 'background 0.6s ease' } : wrapperStyle),
    [equippedBackground, wrapperStyle]
  );

  const interactiveLayerIds = useMemo(() => [
    ...(!selectedCountry ? ['countries-hover-fill'] : []),
    ...(selectedCountry && currentZoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 ? ['provinces-fill'] : []),
    ...(landmarkState.landmarks.length > 0 ? [LANDMARK_LAYER_ID] : [])
  ], [selectedCountry, currentZoom, landmarkState.landmarks.length]);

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
            onError={(e) => reportMapError((e.error as { url?: string } | undefined)?.url)}
            transformRequest={transformMapRequest}
            onMouseMove={onGlobalMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={onGlobalMapClick}
            onZoom={handleZoom}
            onMoveEnd={handleTeacherMoveEnd}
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

            {passport.loaded && landmarkIsos.length > 0 && (
              <FogOfWarLayer
                landmarkIsos={landmarkIsos}
                exploredIsos={passport.exploredIsos}
                visible={viewMode === 'GLOBE' && passport.fogEnabled && !selectedCountry}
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

            {viewMode === 'GLOBE' && landmarkState.landmarks.length > 0 && (
              <LandmarksLayer
                landmarks={landmarkState.landmarks}
                stampedIds={stampedLandmarkIds}
                zoom={currentZoom}
                selectedId={landmarkState.selectedId}
                selected={landmarkState.detail}
                onSparkleClick={handleLandmarkSparkle}
                showNames={mapVariant !== 'pixel'}
                selectedModelShown={landmark3D.hasModel}
              />
            )}

            {viewMode === 'GLOBE' && wonders.wonders.length > 0 && (
              <WondersLayer
                wonders={wonders.wonders}
                zoom={currentZoom}
                onDiscover={handleWonderSparkle}
                onOpen={(w) => showWonder(w, false)}
              />
            )}

            <ProvinceMarkers
              selectedCountry={selectedCountry}
              currentZoom={currentZoom}
              provincesGeoJson={provincesGeoJson}
              setSelectedProvince={setSelectedProvince}
              mapRef={mapRef}
            />

            {viewMode === 'GLOBE' && weatherLayer !== 'none' && weatherProbe.point && (
              <WeatherProbePin lng={weatherProbe.point.lng} lat={weatherProbe.point.lat} />
            )}

            {gamePrefs.xpPopups && xpPopups.map(popup => (
              <Popup
                key={popup.id}
                longitude={popup.lng}
                latitude={popup.lat}
                closeButton={false}
                closeOnClick={false}
                anchor="bottom"
                className="xp-popup pointer-events-none [&_.maplibregl-popup-content]:!bg-transparent [&_.maplibregl-popup-content]:!p-0 [&_.maplibregl-popup-content]:!shadow-none [&_.maplibregl-popup-tip]:!hidden"
              >
                {/* Decorative gold pack chip; screen readers get the live-region announcement below. */}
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

      {/* Render the details panel conditionally */}
      {viewMode === 'GLOBE' && selectedProvince && (
        <ProvinceDetailsPanel
          provinceSlug={selectedProvince}
          provinceName={provinceDisplayName(selectedProvince, provincesGeoJson)}
          onClose={handleCloseProvinceDetails}
          onLookForward={handleLookForward}
          onPopulationClick={handleFetchPopulationDensity}
          onClearDensity={() => setDensityGeoJson(null)}
          isFetchingDensity={isFetchingDensity}
          densityLoaded={densityGeoJson !== null}
        />
      )}

      {/* ── Game Lobby Overlay ── */}
      {viewMode === 'LOBBY' && !classId && (
        <GameLobbyOverlay 
          onPlayNow={handlePlayNow} 
          username={user?.username || user?.fullName} 
          avatarSrc={avatarSrc}
          onAvatarClick={user?.id ? openAvatarPicker : undefined}
          coins={shop.state?.balance}
          onOpenShop={shop.state ? openShop : undefined}
          avatarFrame={shop.state?.equippedFrame}
          avatarHat={shop.state?.equippedHat}
          petAccessory={shop.state?.equippedPet}
          wornBadge={shop.state?.equippedBadge}
          dailyRefreshKey={shieldBuys}
          level={level} 
          title={titles.equipped}
          onOpenTitles={openTitles}
          onOpenReview={user?.id ? reviewGames.openTrip : undefined}
          onOpenQuiz={user?.id ? reviewGames.openQuiz : undefined}
          onOpenLearn={learn.openHome}
          reviewRefreshKey={reviewGames.refreshKey}
          promptsPaused={tutorial.active || tutorial.pending}
          eventsEnabled={!!user?.id}
          onShopChanged={() => void shop.refresh()}
          onProgress={(progress) => {
            const newMax = progress.xpRequiredForNextLevel === -1 ? progress.totalXp : progress.xpRequiredForNextLevel;
            setProgress(progress.currentLevel, progress.totalXp, newMax);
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
            reviewGames.close();
            learn.close();
            setViewMode('LOBBY');
          }}
        />
      )}

      {/* ── Memory Trip and Memory Quiz (reviews of the player's own finds) ── */}
      <ReviewGames
        games={reviewGames}
        onExplore={handlePlayNow}
        onProgress={(progress: ProgressResponse) => {
          const newMax = progress.xpRequiredForNextLevel === -1 ? progress.totalXp : progress.xpRequiredForNextLevel;
          setProgress(progress.currentLevel, progress.totalXp, newMax);
          void refreshAdvancements();
          void refreshShop();
        }}
      />



      {/* ── Learn panel: geology lessons ── */}
      {learn.open && (
        <Suspense fallback={null}>
          <LearnPanel
            learn={learn}
            loggedIn={!!user?.id}
            onExploreMap={exploreFromLesson}
            onProgress={(progress: ProgressResponse) => {
              const newMax = progress.xpRequiredForNextLevel === -1 ? progress.totalXp : progress.xpRequiredForNextLevel;
              setProgress(progress.currentLevel, progress.totalXp, newMax);
              void refreshAdvancements();
              void refreshShop();
            }}
          />
        </Suspense>
      )}

      {/* ── GeologicalStratification (province-level) ── */}
      {viewMode === 'PROVINCE_STRATIGRAPHY' && selectedProvince && (
        <GeologicalStratification
          provinceSlug={selectedProvince}
          provinceName={provinceDisplayName(selectedProvince, provincesGeoJson)}
          center={provinceCenter(selectedProvince, provincesGeoJson)}
          countryFlag={activeFlag}
          onBack={handleBackFromStratigraphy}
          onLearnLayers={() => learn.openLesson('earth-layers')}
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
      {viewMode === 'GLOBE' && (
        <StyleSwitcher
          mapVariant={mapVariant}
          onVariantChange={handleVariantChange}
          regions={selectedCountry === 'VN' && provincesGeoJson ? { on: showRegions, onToggle: toggleRegions } : undefined}
        />
      )}

      {/* ── HUD: Teacher Monitoring Mode (Top Left) ── */}
      {classId && (
        <TeacherMonitorPanel
          monitorStatus={monitorStatus}
          monitorEvents={monitorEvents}
          monitorError={monitorError}
          endingSession={endingSession}
          onStop={handleStopMonitoring}
        />
      )}

      {/* ── HUD: Student in a live class, lobby (under the top bar) ── */}
      {viewMode === 'LOBBY' && followBanner}

      {/* ── HUD: Bottom overlays (tooltips, hints, drill button) ── */}
      {viewMode !== 'LOBBY' && (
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
        />
      )}

      {/* ── HUD: Right-side panel (Graphics + Weather) ── */}
      <div className="absolute right-3 top-[294px] z-[60] flex flex-col items-end gap-2 sm:right-16 sm:top-4">

        {/* Student in a live class, globe: top right on wide screens, under the player HUD on phones */}
        {viewMode === 'GLOBE' && followBanner}

        {viewMode === 'GLOBE' && (
          <SettingsDropdown
            graphicsTier={graphicsTier}
            onGraphicsChange={handleGraphicsChange}
            weatherLayer={weatherLayer}
            setWeatherLayer={changeWeatherLayer}
            weatherStatus={weatherStatus}
            showWindOverlay={showWindOverlay}
            setShowWindOverlay={setShowWindOverlay}
            onReturnToLobby={() => setViewMode('LOBBY')}
            fogEnabled={passport.fogEnabled}
            onFogChange={passport.setFog}
            onReplayTutorial={user?.role === 'STUDENT' && !classId ? () => {
              tutorial.replay();
              setViewMode('LOBBY');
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
      {tutorial.visible && tutorial.step && (
        <TutorialOverlay
          step={tutorial.step}
          number={tutorial.number}
          total={tutorial.total}
          onNext={tutorial.step.id === 'play' ? handlePlayNow : tutorial.next}
          onSkip={tutorial.skip}
          onFinish={tutorial.finish}
        />
      )}

      {viewMode !== 'LOBBY' && (
        <>
          {!tutorial.active && (
            <NPCDialogueBox
              selectedMapItem={selectedMapItem}
              onQuizAnswered={handleQuizAnswered}
              onReward={handleMaiReward}
            />
          )}
          {!classId && viewMode !== 'PROVINCE_STRATIGRAPHY' && (
            <PlayerHud
              avatarSrc={avatarSrc}
              onAvatarClick={user?.id ? openAvatarPicker : undefined}
              coins={shop.state?.balance}
              coinGain={shop.gain}
              onCoinsClick={openShop}
              avatarFrame={shop.state?.equippedFrame}
              avatarHat={shop.state?.equippedHat}
              wornBadge={shop.state?.equippedBadge}
              name={user?.fullName || user?.username || 'Nguyễn Trần Gia Bảo'}
              level={level}
              xp={xp}
              maxXp={maxXp}
              title={titles.equipped}
              onTitleClick={openTitles}
              passport={passport.loaded ? { count: passport.stampCount, total: landmarkState.landmarks.length } : undefined}
              onPassportClick={() => {
                setPassportOpen(true);
                playSfx('mapOpen');
                if (passport.error) void passport.reload();
              }}
              books={[
                {
                  key: 'learn',
                  label: tLearn('open'),
                  icon: <GameIcon name="book" size={26} />,
                  onClick: learn.openHome,
                },
                {
                  key: 'mastery',
                  label: claimableCount(mastery.state) > 0 ? tMastery('openAriaClaimable', { count: claimableCount(mastery.state) }) : tMastery('openAria'),
                  icon: <GameIcon name="medalGold" size={26} />,
                  badge: claimableCount(mastery.state),
                  onClick: () => {
                    setMasteryOpen(true);
                    void refreshMastery();
                  },
                },
                {
                  key: 'advancements',
                  label: advancements.claimable > 0 ? tBooks('open.advancementsClaimable', { count: advancements.claimable }) : tBooks('open.advancements'),
                  icon: <GameIcon name="scroll" size={26} />,
                  badge: advancements.claimable,
                  onClick: () => {
                    playSfx('bookOpen');
                    setAdvancementsOpen(true);
                    void refreshAdvancements();
                  },
                },
                {
                  key: 'discovery',
                  label: tBooks('open.discovery'),
                  icon: <GameIcon name="magnifier" size={26} />,
                  onClick: () => {
                    playSfx('bookOpen');
                    setDiscoveryOpen(true);
                    void wonders.refresh();
                  },
                },
                ...(shop.owned('SPARKLE_HINT') > 0
                  ? [{
                      key: 'hint',
                      label: tShop('hintButton', { count: shop.owned('SPARKLE_HINT') }),
                      icon: <GameIcon name="target" size={26} />,
                      badge: shop.owned('SPARKLE_HINT'),
                      onClick: () => void handleSparkleHint(),
                    }]
                  : []),
                ...(shop.owned('WONDER_WHISPER') > 0
                  ? [{
                      key: 'whisper',
                      label: tShop('whisperButton', { count: shop.owned('WONDER_WHISPER') }),
                      icon: <GameIcon name="star" size={26} />,
                      badge: shop.owned('WONDER_WHISPER'),
                      onClick: () => void handleWonderWhisper(),
                    }]
                  : []),
              ]}
            />
          )}
        </>
      )}
      {viewMode === 'GLOBE' && landmarkState.selectedId && (
        <LandmarkCard
          detail={landmarkState.detail}
          loading={landmarkState.loadingDetail}
          error={landmarkState.detailError}
          in3D={landmark3D.active}
          orbiting={landmark3D.orbiting}
          onRetry={landmarkState.retry}
          onClose={closeLandmark}
          onView3D={() => {
            const d = landmarkState.detail;
            if (d) {
              // Taking over the 3D view is exploring on their own, like dragging the map
              if (followingTeacher) followTeacher.optOut();
              // Not the teacher's 3D view: "Follow again" replaces it with theirs
              teacher3DShownRef.current = 'own';
              playSfx('whoosh', 0.4);
              landmark3D.enter(d.longitude, d.latitude, landmarkColor(d.wikidataId, d.categoryEn), landmarkModel(d.wikidataId));
            }
          }}
          onExit3D={() => {
            if (followingTeacher) followTeacher.optOut();
            exitLandmark3D(true);
          }}
          onResumeOrbit={landmark3D.startOrbit}
          stamp={passport.cardStamp}
        />
      )}
      {viewMode === 'GLOBE' && openWonder && (
        <WonderCard
          wonder={openWonder}
          justFoundXp={wonderJustFoundXp}
          in3D={wonder3D.active}
          orbiting={wonder3D.orbiting}
          onClose={() => closeWonder(true)}
          onView3D={() => {
            playSfx('whoosh', 0.4);
            enterWonder3D(openWonder);
          }}
          onExit3D={() => exitWonder3D(true)}
          onResumeOrbit={wonder3D.startOrbit}
          onLearn={LESSON_FOR_WONDER[openWonder.code] ? () => learn.openLesson(LESSON_FOR_WONDER[openWonder.code]) : undefined}
        />
      )}
      {viewMode === 'GLOBE' && weatherLayer !== 'none' && !landmarkState.selectedId && !openWonder && (
        <WeatherProbeCard
          probe={weatherProbe}
          focus={weatherLayer}
          onClose={closeWeatherProbe}
          onRetry={() => weatherProbe.point && probeWeather(weatherProbe.point.lng, weatherProbe.point.lat)}
          lesson={weatherLesson}
          mapTime={Math.abs(weatherTimeline.offsetHours) >= 2 ? weatherTimeline.time : null}
        />
      )}
      {viewMode === 'GLOBE' && weatherLayer !== 'none' && (
        <WeatherPanel layer={weatherLayer} timeline={weatherTimeline} lesson={weatherLesson} />
      )}
      <ShopPanel
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        state={shop.state}
        avatarSrc={avatarSrc}
        onBuy={handleBuy}
        onEquip={shop.equip}
        onUseHelper={viewMode === 'GLOBE'
          ? (code) => void (code === 'SPARKLE_HINT' ? handleSparkleHint() : handleWonderWhisper())
          : undefined}
      />
      {avatarPickerOpen && (
        <AvatarPicker
          current={myAvatar.code}
          fallbackSeed={avatarFallbackSeed}
          onSave={myAvatar.save}
          onClose={() => setAvatarPickerOpen(false)}
        />
      )}
      {viewMode === 'GLOBE' && wonders.tracked && (
        <WonderRadar wonder={wonders.tracked} mapRef={mapRef} onStop={() => wonders.setTracked(null)} />
      )}

      <PassportBook
        open={passportOpen}
        onClose={() => setPassportOpen(false)}
        landmarks={landmarkState.landmarks}
        stamps={passport.stamps}
        stampXp={PASSPORT_STAMP_XP}
        loading={!passport.loaded}
        error={passport.error}
        onRetry={() => void passport.reload()}
        fogEnabled={passport.fogEnabled}
        onFogChange={passport.setFog}
        onOpenLandmark={openFromPassport}
        onFlyTo={flyFromPassport}
      />

      <MasteryPanel
        open={masteryOpen}
        onClose={() => setMasteryOpen(false)}
        state={mastery.state}
        error={mastery.error}
        onRetry={() => void refreshMastery()}
        claiming={mastery.claiming}
        onClaim={(track, tier) => {
          mastery
            .claim(track, tier)
            .then((result) => {
              const p = result.state.progress;
              setProgress(p.currentLevel, p.totalXp, p.xpRequiredForNextLevel === -1 ? p.totalXp : p.xpRequiredForNextLevel);
              playSfx('medal');
              void refreshAdvancements();
              toast.success(tMastery('claimedToast', { tier: tMastery(`tiers.${tier}`), xp: result.xpAwarded }));
            })
            .catch(() => {
              playSfx('error', 0.4);
              toast.error(tMastery('claimError'));
            });
        }}
      />

      <AdvancementBook
        open={advancementsOpen}
        onClose={() => setAdvancementsOpen(false)}
        state={advancements.state}
        error={advancements.error}
        claiming={advancements.claiming}
        onClaim={(code) => {
          advancements
            .claim(code)
            .then((result) => {
              const p = result.state.progress;
              setProgress(p.currentLevel, p.totalXp, p.xpRequiredForNextLevel === -1 ? p.totalXp : p.xpRequiredForNextLevel);
              playSfx('reward');
              toast.success(tBooks('toast.claimed', { name: tBooks(`advancements.items.${code}.name`), xp: result.xpAwarded }));
            })
            .catch(() => {
              playSfx('error', 0.4);
              toast.error(tBooks('toast.claimError'));
            });
        }}
      />

      <DiscoveryBook
        open={discoveryOpen}
        onClose={() => setDiscoveryOpen(false)}
        wonders={wonders.wonders}
        trackedCode={wonders.tracked?.code ?? null}
        onTrack={wonders.setTracked}
        onVisit={(w) => {
          setDiscoveryOpen(false);
          showWonder(w, true);
        }}
      />

      {!classId && (
        <AdvancementToast
          queue={advancementToasts}
          onShown={shiftAdvancementToast}
          muted={!gamePrefs.achievementPopups}
          onOpen={() => {
            setAdvancementsOpen(true);
            void refreshAdvancements();
          }}
        />
      )}

      <TitleBook
        open={titlesOpen}
        onClose={() => setTitlesOpen(false)}
        titles={titles.titles}
        equippedId={titles.equipped.id}
        stats={titles.stats}
        loadingStats={titles.loadingStats}
        statsError={titles.statsError}
        onEquip={(title) => {
          titles.equip(title);
          toast.success(tTitles('equippedToast', { name: tTitles(`names.${title.id}`) }));
        }}
      />
    </div>
  );
}