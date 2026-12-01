import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Loader2 } from 'lucide-react';
import GameIcon from './HUD/skin/GameIcon';

import { useProvinceGeoData } from '../hooks/useProvinceGeoData';
import { booksApi } from '../services/booksApi';
import { earthService } from '../services/earthService';
import type { SpeciesReason } from '../services/earthService';
import { useGamePrefs } from '../utils/gamePrefs';
import { playSfx, playUiSound } from '../utils/uiSound';
import { crossSectionTheme } from '../config/crossSectionThemes';
import SceneryCanvas from './geology/SceneryCanvas';
import RootsCanvas from './geology/RootsCanvas';
import WeatherOverlay from './geology/WeatherOverlay';
import { GroundLife, SkyLife } from './geology/SceneLife';
import SurfaceLifeOverlay from './geology/SurfaceLifeOverlay';
import OreGroundOverlay from './geology/OreGroundOverlay';
import CompleteCelebration from './geology/CompleteCelebration';
import ItemDetailCard from './geology/ItemDetailCard';
import { SoilSwatch } from './geology/CrossSectionBits';
import { CROSS_SECTION_CSS } from './geology/crossSectionCss';
import {
  CLOUDS, depthRangeText, itemKey, LAYERS, PLANT_SIZE, popupPoint, ROOT_DEPTH, seededShuffle, SKY_HEIGHT, XP_PER_DISCOVERY,
  type GeoItem, type LayerKey,
} from './geology/crossSectionData';
import {
  CockpitBarBackdrop,
  DeepCavernChamber,
  DrillPodShaftGauge,
  GrassToSoilTransition,
  HeadlampIcon,
  SonarDishIcon,
  SonarPulseOverlay,
  type ShaftTick,
} from './geology/drillpod/DrillPodArt';
import {
  HiddenRelicsOverlay,
  pickProvinceRelics,
  RelicDetailModal,
  type PlacedRelic,
  type RelicId,
} from './geology/drillpod/HiddenRelicsOverlay';
import { DRILL_POD_ASSETS } from './geology/drillpod/drillPodAssets';
import './geology/drillpod/drillPod.css';
import { motionCss } from './learn/visuals/motion';
import { SKY_EMOJI, useLiveWeather } from '../hooks/useLiveWeather';
import { skyKind } from '../utils/weatherExplain';

/** The cross-section's styles, with its motion rules also scoped to the "Always animate" switch. */
const STYLE = motionCss(CROSS_SECTION_CSS);

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── GeologicalStratification (Brass Subterranean Drill-Pod Explorer) ─────────

interface GeologicalStratificationProps {
  provinceSlug: string;
  provinceName: string;
  /** The province's centre, for its live weather (none: the usual sunny sky). */
  center?: { lat: number; lng: number } | null;
  countryFlag: string;
  /** The province's natural region from the data ("delta", "rainforest"...); sets the landscape and soil. */
  region?: string | null;
  onBack: () => void;
  onInteract?: (itemId: string) => Promise<void>;
  /** Opens the Earth's layers lesson from "Deeper still". */
  onLearnLayers?: () => void;
}

export default function GeologicalStratification({
  provinceSlug,
  provinceName,
  center,
  region,
  onBack,
  onInteract,
  onLearnLayers,
}: GeologicalStratificationProps) {
  const { t, i18n } = useTranslation(['geology', 'weather']);
  const { data, loading } = useProvinceGeoData(provinceSlug);
  const weather = useLiveWeather(center?.lat, center?.lng);
  const weatherKind = weather ? skyKind(weather.weatherCode) : null;
  const theme = useMemo(() => crossSectionTheme(provinceSlug, region), [provinceSlug, region]);
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const scrollRef = useRef<HTMLDivElement>(null);
  const soilStackRef = useRef<HTMLDivElement>(null);
  const drillTimerRef = useRef<number | null>(null);
  const sonarTimerRef = useRef<number | null>(null);

  const [selectedCrop, setSelectedCrop] = useState<GeoItem | null>(null);
  const [discoveredItems, setDiscoveredItems] = useState<Set<string>>(new Set());
  const [justFound, setJustFound] = useState<Set<string>>(new Set());
  /** Names of species and layers the player already found in this province (from the discovery book). */
  const [knownHere, setKnownHere] = useState<Set<string>>(new Set());
  const [xpPopups, setXpPopups] = useState<Array<{ id: number; x: number; y: number }>>([]);
  /** Why each crop / farm animal does well here, by species id. */
  const [reasons, setReasons] = useState<Map<string, SpeciesReason>>(new Map());
  /** Shown once, when the last thing in the province is found during this visit. */
  const [celebrate, setCelebrate] = useState(false);
  // One random seed per mount keeps the surface-life order shuffled but render pure.
  const [shuffleSeed] = useState(() => Math.random());

  // ── Drill-Pod Live Telemetry, Sonar Ping, Headlamp & Hidden Fossil Relics ──
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDrilling, setIsDrilling] = useState(false);
  const [sonarPingId, setSonarPingId] = useState(0);
  const [sonarActive, setSonarActive] = useState(false);
  const [headlampOn, setHeadlampOn] = useState(true);
  const [lampPos, setLampPos] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });
  const [soilSize, setSoilSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [selectedRelic, setSelectedRelic] = useState<PlacedRelic | null>(null);
  const provinceRelics = useMemo(() => pickProvinceRelics(provinceSlug), [provinceSlug]);
  const [excavatedRelics, setExcavatedRelics] = useState<Set<RelicId>>(() => {
    try {
      const raw = localStorage.getItem(`paws-path:geo-relics:${provinceSlug}`);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed as RelicId[]) : new Set();
    } catch {
      return new Set();
    }
  });

  // Reset loaded relics when switching province
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`paws-path:geo-relics:${provinceSlug}`);
      const parsed = raw ? JSON.parse(raw) : [];
      setExcavatedRelics(Array.isArray(parsed) ? new Set(parsed as RelicId[]) : new Set());
    } catch {
      setExcavatedRelics(new Set());
    }
  }, [provinceSlug]);

  // Measure soil stack dimensions so Headlamp proximity math stays exact at any viewport width
  useEffect(() => {
    const el = soilStackRef.current;
    if (!el) return;
    const sync = () => setSoilSize({ w: el.clientWidth, h: el.clientHeight });
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (drillTimerRef.current !== null) window.clearTimeout(drillTimerRef.current);
      if (sonarTimerRef.current !== null) window.clearTimeout(sonarTimerRef.current);
    };
  }, []);

  // Earlier finds show as found (and aren't sent again, which the server would reject).
  useEffect(() => {
    let cancelled = false;
    booksApi.discoveryBook()
      .then((book) => {
        if (cancelled) return;
        const here = (finds: Array<{ provinceSlug: string }>) => finds.some((f) => f.provinceSlug === provinceSlug);
        setKnownHere(new Set([
          ...book.entries.filter((e) => here(e.discoveries)).map((e) => e.name),
          ...book.layers.filter((l) => here(l.discoveries)).map((l) => l.id),
        ]));
      })
      .catch(() => undefined); // guests and offline: nothing to show
    return () => {
      cancelled = true;
    };
  }, [provinceSlug]);

  useEffect(() => {
    let cancelled = false;
    earthService.getSpeciesReasons(provinceSlug)
      .then((list) => {
        if (!cancelled) setReasons(new Map(list.map((r) => [r.speciesId, r])));
      })
      .catch(() => undefined); // the card simply has no "why" section
    return () => {
      cancelled = true;
    };
  }, [provinceSlug]);

  /** Found this visit, or before (by name, as the discovery book stores it). */
  const isFound = (item: GeoItem) => discoveredItems.has(itemKey(item) ?? '') || knownHere.has(item.species.name);

  const handleItemClick = async (item: GeoItem, e?: ReactMouseEvent<HTMLElement>) => {
    setSelectedCrop(item);
    const point = e ? popupPoint(e) : null;
    const itemId = itemKey(item);
    const kind = item.species.type;
    if (itemId && !isFound(item)) {
      playSfx(kind === 'MINERAL' ? 'reward' : kind === 'LAYER' ? 'stamp' : 'correct', 0.5);
      setDiscoveredItems(prev => new Set(prev).add(itemId));
      setJustFound(prev => new Set(prev).add(itemId));

      if (onInteract) {
        try {
          await onInteract(itemId);

          if (point) {
            const newPopup = { id: Date.now(), x: point.x, y: point.y };
            setXpPopups(prev => [...prev, newPopup]);
            setTimeout(() => {
              setXpPopups(prev => prev.filter(p => p.id !== newPopup.id));
            }, 1500);
          }
        } catch {
          // Rollback if the API call failed
          setDiscoveredItems(prev => {
            const next = new Set(prev);
            next.delete(itemId);
            return next;
          });
        }
      }
    } else {
      playSfx('popupOpen', 0.35);
    }
  };

  const closeCard = () => {
    playSfx('popupClose', 0.35);
    setSelectedCrop(null);
  };

  const species: GeoItem[] = useMemo(() => data?.species ?? [], [data?.species]);
  const surfaceFlora = useMemo(() => species.filter((s) => s.species.type === 'FLORA'), [species]);
  const surfaceFauna = useMemo(() => species.filter((s) => s.species.type === 'FAUNA'), [species]);
  const surfaceLife = useMemo(
    () => seededShuffle([...surfaceFlora, ...surfaceFauna], shuffleSeed),
    [surfaceFlora, surfaceFauna, shuffleSeed]
  );
  const groundMinerals = useMemo(() => species.filter((s) => s.species.type === 'MINERAL'), [species]);

  const found = useMemo(() => {
    const out = new Set(discoveredItems);
    for (const item of species) if (knownHere.has(item.species.name)) out.add(itemKey(item) ?? '');
    for (const layer of LAYERS) if (knownHere.has(layer.id)) out.add(layer.id);
    return out;
  }, [discoveredItems, knownHere, species]);

  const total = species.length + LAYERS.length;
  const foundCount =
    species.filter((item) => found.has(itemKey(item) ?? '')).length + LAYERS.filter((l) => found.has(l.id)).length;
  const remainingCount = Math.max(0, total - foundCount);
  const complete = !loading && species.length > 0 && foundCount >= total;
  const finishedThisVisit = complete && discoveredItems.size > 0;

  useEffect(() => {
    if (!finishedThisVisit) return;
    playSfx('levelUp', 0.55);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCelebrate(true);
  }, [finishedThisVisit]);

  // Dismiss modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCrop(null);
        setSelectedRelic(null);
        setCelebrate(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleExcavateRelic = useCallback((relic: PlacedRelic) => {
    setExcavatedRelics((prev) => {
      const isNew = !prev.has(relic.id);
      if (isNew) {
        playSfx('reward', 0.55);
        const next = new Set(prev);
        next.add(relic.id);
        try {
          localStorage.setItem(`paws-path:geo-relics:${provinceSlug}`, JSON.stringify([...next]));
        } catch {
          // ignore storage quota
        }
        return next;
      }
      playSfx('popupOpen', 0.35);
      return prev;
    });
    setSelectedRelic(relic);
  }, [provinceSlug]);

  // Live borehole scroll tracking -> drives Drill-Pod depth rider + live rock temp/pressure telemetry
  const handleScroll = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const pct = Math.max(0, Math.min(1, scroller.scrollTop / maxScroll));
    setScrollProgress(pct);

    if (motion) {
      setIsDrilling(true);
      if (drillTimerRef.current !== null) window.clearTimeout(drillTimerRef.current);
      drillTimerRef.current = window.setTimeout(() => setIsDrilling(false), 240);
    }
  }, [motion]);

  // Fire golden Sonar Ping radar wave across the soil stack!
  const triggerSonarPing = () => {
    playSfx('select', 0.55);
    setSonarPingId((n) => n + 1);
    setSonarActive(true);
    if (sonarTimerRef.current !== null) window.clearTimeout(sonarTimerRef.current);
    sonarTimerRef.current = window.setTimeout(() => setSonarActive(false), 2200);
  };

  // Smooth jump to a chosen soil horizon when clicking a depth tick on the borehole shaft
  const jumpToLayer = useCallback((key: LayerKey) => {
    const scroller = scrollRef.current;
    const soilEl = soilStackRef.current;
    if (!scroller || !soilEl) return;
    const layer = LAYERS.find((l) => l.key === key);
    if (!layer) return;
    playUiSound('click');
    const targetTop = soilEl.offsetTop + (layer.top / 100) * soilEl.offsetHeight - 40;
    scroller.scrollTo({ top: Math.max(0, targetTop), behavior: motion ? 'smooth' : 'auto' });
  }, [motion]);

  // Track pointer for the underground headlamp spotlight cone
  const handleSoilPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!headlampOn) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setLampPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const metres = (m: number) => m.toLocaleString(i18n.language);
  const depthRange = (layer: (typeof LAYERS)[number]) => depthRangeText(layer, t, i18n.language);
  const pixelArt: CSSProperties = { imageRendering: 'pixelated', filter: theme.field || undefined };

  // Dynamic cockpit telemetry: switches from Surface Weather -> Underground Depth, Rock Temp & Pressure
  const isUnderground = scrollProgress >= 0.16;
  const estDepthMeters = scrollProgress < 0.25
    ? +(scrollProgress * 2.0).toFixed(1)
    : scrollProgress < 0.65
      ? +(0.5 + (scrollProgress - 0.25) * 4.5).toFixed(1)
      : Math.round(2.3 + (scrollProgress - 0.65) * 32);
  const surfaceTemp = weather ? Math.round(weather.temperature) : 26;
  const estRockTemp = Math.round(surfaceTemp + Math.max(0, scrollProgress - 0.14) * 42);
  const estAtm = (1 + Math.max(0, scrollProgress - 0.14) * 4.4).toFixed(1);

  const shaftTicks: ShaftTick[] = useMemo(
    () =>
      LAYERS.map((l, i) => ({
        key: l.key,
        topPct: i === 0 ? 3 : Math.min(93, (l.top / 94) * 100),
        label: t('depth', { m: metres(l.from) }),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language]
  );

  return (
    <div
      id="geological-stratification"
      className={`lesson-motion absolute inset-0 z-20 flex flex-col overflow-hidden bg-[#0a1628] ${motion ? 'dp-motion' : 'dp-calm'}`}
      style={{ animation: 'gs-fade-in 0.4s ease both' }}
    >
      {/* lesson-motion + motionCss: the "Always animate" setting also brings this scene to life. */}
      <style>{STYLE}</style>

      {/* Full-viewport Sonar Ping shockwave & scanning beam overlay */}
      <SonarPulseOverlay pingId={sonarPingId} />

      {/* ── XP Popups ── */}
      {xpPopups.map((popup) => (
        <div
          key={popup.id}
          className="pointer-events-none fixed z-[100] whitespace-nowrap text-2xl font-black text-[#ffd84d]"
          style={{
            left: popup.x,
            top: popup.y,
            transform: 'translate(-50%, -100%)',
            animation: 'phud-xp-float 1.5s ease-out forwards',
            textShadow: '0 2px 0 #4a2c00, 0 0 6px rgba(0,0,0,0.8)',
          }}
        >
          {t('xpGain', { xp: XP_PER_DISCOVERY })}
        </div>
      ))}

      {/* ── Sticky Brass Drill-Pod Cockpit HUD Bar ── */}
      <header className="dp-hud-bar">
        <CockpitBarBackdrop />

        <button
          id="btn-back-from-stratigraphy"
          type="button"
          onClick={() => {
            playSfx('popupClose', 0.4);
            onBack();
          }}
          aria-label={t('backLabel')}
          className="dp-back-btn"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
          <span className="hidden sm:inline">{t('back')}</span>
        </button>

        {/* Center Cockpit Title & Dynamic Depth/Temp/Pressure Telemetry */}
        <div className="dp-telemetry-pill">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={DRILL_POD_ASSETS.podSprite}
              alt=""
              aria-hidden="true"
              className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
            />
            <div className="min-w-0 leading-tight">
              <h2 className="truncate font-display text-sm font-extrabold tracking-wide text-amber-50 sm:text-base">
                {provinceName}
              </h2>
              <p className="truncate text-xs font-semibold leading-normal text-amber-200/80">
                {theme.region ? `${t(`regions.${theme.region}.name`)} · ${t('crossSection')}` : t('crossSection')}
              </p>
            </div>
          </div>

          <div
            className="dp-telemetry-readout"
            data-deep={isUnderground}
            aria-live="polite"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                isUnderground ? 'bg-amber-400 shadow-[0_0_6px_#fbbf24]' : 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
              }`}
            />
            <span className="font-mono">
              {isUnderground
                ? t('drillPod.telemetryDeep', {
                    depth: t('depth', { m: estDepthMeters }),
                    temp: estRockTemp,
                    atm: estAtm,
                  })
                : weather && weatherKind
                  ? `${t('drillPod.surfaceMode')} · ${surfaceTemp}°C`
                  : t('drillPod.surfaceMode')}
            </span>
          </div>
        </div>

        {/* Right Controls: Specimen Counter + Headlamp Toggle + Golden Sonar Ping */}
        <div className="relative z-[2] flex shrink-0 items-center gap-1.5 sm:gap-2">
          {total > LAYERS.length && (
            <div className={`dp-counter-pill ${complete ? 'dp-counter-done' : ''}`}>
              {complete ? (
                <GameIcon name="checked" size={18} />
              ) : (
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-amber-200/80 bg-amber-400/80" />
              )}
              <span aria-hidden="true">{t('foundCount', { found: foundCount, total })}</span>
              <span aria-hidden="true" className="hidden h-1.5 w-10 overflow-hidden rounded-full bg-slate-900 sm:block">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-[width] duration-300"
                  style={{ width: `${Math.round((foundCount / Math.max(1, total)) * 100)}%` }}
                />
              </span>
              <span className="sr-only" role="status">{t('foundLabel', { found: foundCount, total })}</span>
            </div>
          )}

          <button
            type="button"
            aria-pressed={headlampOn}
            aria-label={`${t('drillPod.headlamp')} (${t('drillPod.relicCounterLabel', { found: excavatedRelics.size, total: provinceRelics.length })})`}
            title={t('drillPod.headlampHint')}
            onClick={() => {
              playUiSound('switch');
              setHeadlampOn((v) => !v);
            }}
            className="dp-lamp-btn"
          >
            <HeadlampIcon on={headlampOn} />
            <span className="hidden lg:inline">{t('drillPod.headlamp')}</span>
            <span
              className={`rounded-full px-1.5 py-px font-mono text-xs font-black tabular-nums ${
                excavatedRelics.size >= provinceRelics.length
                  ? 'bg-emerald-500/30 text-emerald-200'
                  : 'bg-amber-400/20 text-amber-200'
              }`}
            >
              {excavatedRelics.size}/{provinceRelics.length}
            </span>
          </button>

          <button
            type="button"
            onClick={triggerSonarPing}
            aria-label={t('drillPod.sonarBtn')}
            className="dp-sonar-btn"
          >
            <SonarDishIcon scanning={sonarActive} />
            <span className="hidden sm:inline">
              {sonarActive ? t('drillPod.sonarScanning') : t('drillPod.sonarBtn')}
            </span>
          </button>
        </div>
      </header>

      {/* Brief Sonar Ping status toast below header */}
      {sonarActive && (
        <div className="pointer-events-none fixed inset-x-0 top-[72px] z-[35] flex justify-center px-3" role="status" aria-live="polite">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-[#0b1836]/92 px-3.5 py-1 text-xs font-extrabold leading-normal text-amber-100 shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#facc15]" />
            <span>
              {remainingCount > 0
                ? t('drillPod.sonarFound', { count: remainingCount })
                : t('drillPod.sonarAllFound')}
            </span>
          </span>
        </div>
      )}

      {/* ── Scrollable Cross-Section Content ── */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="dp-basalt-bg scroll-slim scroll-dark w-full flex-1 overflow-y-auto overflow-x-hidden"
      >
        {/* 1. Lush Painterly Sky, Regional Scenery & Surface Life */}
        <div className="relative z-10 w-full overflow-hidden" style={{ height: SKY_HEIGHT }}>
          <img
            src={DRILL_POD_ASSETS.surfaceMeadow}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-bottom"
            style={{ filter: theme.field || undefined }}
          />
          {theme.scene && (
            <SceneryCanvas
              scene={theme.scene}
              city={theme.city}
              className={`absolute inset-0 h-full w-full object-cover object-bottom ${
                theme.scene === 'city' ? 'opacity-90' : 'opacity-35'
              }`}
              style={pixelArt}
            />
          )}
          {theme.skyWash && <div aria-hidden="true" className="absolute inset-0" style={{ background: theme.skyWash }} />}

          {/* Soft atmospheric mist horizon glaze for painterly storybook depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[38%] h-[34%]"
            style={{ background: 'linear-gradient(180deg, rgba(224,242,254,0) 0%, rgba(224,242,254,0.16) 52%, rgba(224,242,254,0) 100%)' }}
          />

          {/* Drifting clouds */}
          {CLOUDS.map((cloud) => (
            <img
              key={cloud.src}
              src={cloud.src}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="geo-cloud pointer-events-none absolute"
              style={{
                top: cloud.top,
                left: cloud.left,
                width: `max(calc(100% * ${cloud.px} / 576), calc(${SKY_HEIGHT} * ${cloud.px} / 324))`,
                imageRendering: 'pixelated',
                animationDuration: `${cloud.duration}s`,
                animationDelay: `${cloud.delay}s`,
              }}
            />
          ))}

          <SkyLife
            night={weather ? !weather.isDay : false}
            wet={weatherKind !== null && ['drizzle', 'rain', 'showers', 'thunder', 'snow'].includes(weatherKind)}
            grassFilter={theme.field || undefined}
          />

          {weather && <WeatherOverlay probe={weather} />}

          {/* Riveted Dark-Brass Biome & Live Weather Corner Plaques */}
          <div className="absolute left-3 top-3 z-20 flex max-w-[min(85%,23rem)] flex-col items-start gap-2 sm:left-5 sm:top-4">
            {theme.region && (
              <div className="dp-corner-plaque">
                <p className="font-display text-xs font-black uppercase tracking-wider leading-normal text-amber-300">
                  {t(`regions.${theme.region}.name`)}
                </p>
                <p className="text-xs font-semibold leading-snug text-amber-50/90">
                  {t(`regions.${theme.region}.soil`)}
                </p>
                {theme.scene === 'city' && (
                  <p className="mt-0.5 text-xs font-semibold leading-snug text-sky-200">🏭 {t('scenes.city')}</p>
                )}
                {theme.city && (
                  <p className="text-xs font-semibold leading-snug text-sky-200">🏙️ {t(`cities.${theme.city}`)}</p>
                )}
              </div>
            )}
            {weather && weatherKind && (
              <div
                className="dp-corner-plaque inline-flex items-center gap-2 py-1.5"
                role="status"
              >
                <span aria-hidden="true" className="dp-live-dot" />
                <span aria-hidden="true" className="text-base leading-none">
                  {!weather.isDay && weatherKind === 'clear' ? '🌙' : SKY_EMOJI[weatherKind]}
                </span>
                <span className="text-xs font-bold leading-normal text-amber-50">
                  <span className="mr-1.5 rounded bg-red-600/90 px-1.5 py-0.5 text-xs font-black uppercase tracking-wide text-white">
                    {t('liveBadge')}
                  </span>
                  {t('liveWeather', {
                    sky: t(!weather.isDay && weatherKind === 'clear' ? 'weather:sky.clearNight' : `weather:sky.${weatherKind}`),
                    t: Math.round(weather.temperature),
                  })}
                </span>
              </div>
            )}
          </div>

          <SurfaceLifeOverlay lifeList={surfaceLife} discoveredItems={found} onLifeClick={handleItemClick} />
        </div>

        {/* Organic grass-tuft & pebble rim softening the surface-to-topsoil seam */}
        <GrassToSoilTransition />

        {/* 2. Painterly Stratified Soil & Rock Stack (tinted per region, organic wavy transitions) */}
        <div
          ref={soilStackRef}
          onPointerMove={handleSoilPointerMove}
          onPointerDown={handleSoilPointerMove}
          onPointerLeave={() => setLampPos((p) => ({ ...p, active: false }))}
          className="dp-soil-stack -mt-1"
        >
          {/* Handcrafted painterly strata bands with wavy geological clip-paths & regional soil tints */}
          <div
            aria-hidden="true"
            className="dp-strata-band dp-strata-topsoil"
            style={{
              backgroundImage: `url("${DRILL_POD_ASSETS.strata.topsoil}")`,
              filter: theme.soil.topsoil || undefined,
            }}
          />
          <div
            aria-hidden="true"
            className="dp-strata-band dp-strata-subsoil"
            style={{
              backgroundImage: `url("${DRILL_POD_ASSETS.strata.subsoil}")`,
              filter: theme.soil.subsoil || undefined,
            }}
          />
          <div
            aria-hidden="true"
            className="dp-strata-band dp-strata-parent"
            style={{
              backgroundImage: `url("${DRILL_POD_ASSETS.strata.parent}")`,
              filter: theme.soil.parent || undefined,
            }}
          />
          <div
            aria-hidden="true"
            className="dp-strata-band dp-strata-bedrock"
            style={{
              backgroundImage: `url("${DRILL_POD_ASSETS.strata.bedrock}")`,
              filter: theme.soil.bedrock || undefined,
            }}
          />

          <RootsCanvas
            className="pointer-events-none absolute inset-0 z-[7] h-full w-full"
            plants={surfaceLife
              .filter((item) => item.species.type === 'FLORA')
              .map((item) => ({ depth: ROOT_DEPTH[PLANT_SIZE[item.species.name] ?? 'medium'], lit: found.has(itemKey(item) ?? '') }))}
          />

          <GroundLife />

          {/* Where the ground below is soaked with water (deltas and the coast). */}
          {theme.waterTable !== null && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[8]" style={{ top: `${theme.waterTable}%` }}>
              <div className="absolute inset-0 bg-gradient-to-b from-[#38bdf8]/30 via-[#38bdf8]/12 to-transparent" />
              <div className="geo-water absolute inset-x-0 top-0 h-1.5 bg-[repeating-linear-gradient(90deg,#7dd3fc_0_18px,#e0f2fe_18px_26px)] opacity-90" />
              <span className="absolute right-24 top-2 rounded-full border border-sky-300/60 bg-[#0b2545]/90 px-2.5 py-0.5 text-xs font-black leading-normal text-[#bae6fd] sm:right-28">
                💧 {t('waterTable')}
              </span>
            </div>
          )}

          {/* Deep subterranean atmospheric darkening + Interactive Headlamp Spotlight Cone */}
          <div
            aria-hidden="true"
            className="dp-headlamp-layer"
            style={{
              background:
                headlampOn && lampPos.active
                  ? `radial-gradient(circle 115px at ${lampPos.x}px ${lampPos.y}px, rgba(255,250,210,0.22) 0%, rgba(254,240,138,0.1) 55%, transparent 100%), radial-gradient(circle 225px at ${lampPos.x}px ${lampPos.y}px, rgba(56,189,248,0.06) 0%, rgba(6,11,24,0.52) 100%)`
                  : 'linear-gradient(180deg, rgba(6,11,24,0.06) 0%, rgba(6,11,24,0.18) 45%, rgba(6,11,24,0.38) 100%)',
            }}
          />

          {/* Fade into the deep at the bottom of the bedrock. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[12%] bg-gradient-to-b from-transparent to-[#0a1628]" />

          {/* ── Ore deposits buried in the parent material and bedrock ── */}
          <OreGroundOverlay
            minerals={groundMinerals}
            discoveredItems={found}
            justFound={justFound}
            sonarActive={sonarActive}
            sonarPingId={sonarPingId}
            onOreClick={handleItemClick}
          />

          {/* ── Secret Fossils & Ancient Relics — ONLY revealed when "Đèn soi" Headlamp sweeps over them! ── */}
          <HiddenRelicsOverlay
            relics={provinceRelics}
            excavatedIds={excavatedRelics}
            headlampOn={headlampOn}
            lampPos={lampPos}
            containerSize={soilSize}
            sonarActive={sonarActive}
            onExcavate={handleExcavateRelic}
          />

          {/* ── Layer hitboxes with riveted dark-brass & glass core-sample badges ── */}
          <div role="group" aria-label={t('layersLabel')}>
            {LAYERS.map((layer) => {
              const isDiscovered = found.has(layer.id);
              const isPinged = sonarActive && !isDiscovered;
              const name = t(`layers.${layer.key}.name`);
              return (
                <button
                  type="button"
                  key={layer.key}
                  aria-label={`${t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })} · ${depthRange(layer)}`}
                  className="dp-layer-btn absolute left-0 z-[16] w-full cursor-pointer transition-colors hover:bg-amber-200/5 focus-visible:bg-amber-200/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300/80"
                  style={{ top: `${layer.top}%`, height: `${layer.bottom - layer.top}%` }}
                  onClick={(e) => handleItemClick({ species: { name: layer.id, type: 'LAYER' }, layerKey: layer.key }, e)}
                >
                  <span
                    aria-hidden="true"
                    className={`dp-layer-pill ${isDiscovered ? 'dp-layer-found' : ''} ${isPinged ? 'dp-layer-pinged' : ''}`}
                  >
                    <SoilSwatch layer={layer.key} filter={theme.soil[layer.key]} size={28} />
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate font-display text-xs font-extrabold text-amber-50 sm:text-sm">
                        {name}
                      </span>
                      <span className="block font-mono text-xs font-bold text-sky-200/90">
                        {depthRange(layer)}
                      </span>
                    </span>
                    {isDiscovered ? (
                      <GameIcon name="checked" size={20} className="shrink-0" />
                    ) : (
                      <span className="h-4 w-4 shrink-0 rounded-full border-2 border-amber-300/55" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ── Calibrated Brass Borehole Depth Shaft with Live Riding Drill-Pod ── */}
          <DrillPodShaftGauge
            scrollProgress={scrollProgress}
            isDrilling={isDrilling}
            ticks={shaftTicks}
            rulerLabel={t('rulerLabel')}
            onJumpToLayer={jumpToLayer}
          />
        </div>

        {/* 3. Deeper still — Full-Bleed Subterranean Crystal Cavern & Earth Core Milestones */}
        <DeepCavernChamber
          title={t('deeper.title')}
          body={t('deeper.body')}
          ctaLabel={t('learnLayers')}
          onLearnLayers={onLearnLayers}
          onAscendToSurface={() => {
            scrollRef.current?.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
          }}
        />
      </div>

      {/* ── Loading Overlay ── */}
      {loading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div role="status" aria-live="polite" className="dp-modal-card flex max-w-xs items-center gap-3 px-4 py-3">
            <Loader2 className="h-6 w-6 shrink-0 animate-spin text-amber-300" aria-hidden="true" />
            <p className="text-sm font-bold text-amber-50">{t('loading')}</p>
          </div>
        </div>
      )}

      {/* ── Province complete ── */}
      {celebrate && !selectedCrop && <CompleteCelebration provinceName={provinceName} total={total} onClose={() => setCelebrate(false)} />}

      {/* ── Item Detail Modal ── */}
      {selectedCrop && (
        <ItemDetailCard
          item={selectedCrop}
          theme={theme}
          discovered={found.has(itemKey(selectedCrop) ?? '')}
          reason={selectedCrop.species.id ? reasons.get(selectedCrop.species.id) : undefined}
          onClose={closeCard}
        />
      )}

      {/* ── Hidden Fossil / Relic Discovery Modal ── */}
      {selectedRelic && (
        <RelicDetailModal
          relic={selectedRelic}
          onClose={() => {
            playSfx('popupClose', 0.35);
            setSelectedRelic(null);
          }}
        />
      )}
    </div>
  );
}
