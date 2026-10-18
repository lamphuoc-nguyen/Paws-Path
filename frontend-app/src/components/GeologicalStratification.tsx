import { useState, useEffect, useMemo } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, Loader2 } from 'lucide-react';
import GameIcon from './HUD/skin/GameIcon';

import { useProvinceGeoData } from '../hooks/useProvinceGeoData';
import { booksApi } from '../services/booksApi';
import { earthService } from '../services/earthService';
import type { SpeciesReason } from '../services/earthService';
import { playSfx } from '../utils/uiSound';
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
  CLOUDS, depthRangeText, itemKey, LAYERS, PLANT_SIZE, popupPoint, ROOT_DEPTH, seededShuffle, SKY_HEIGHT, SOIL_IMG, SOIL_STACK, XP_PER_DISCOVERY,
  type GeoItem,
} from './geology/crossSectionData';
import { motionCss } from './learn/visuals/motion';
import { SKY_EMOJI, useLiveWeather } from '../hooks/useLiveWeather';
import { skyKind } from '../utils/weatherExplain';
import SkinFrame from './HUD/skin/SkinFrame';
import GameButton from './HUD/skin/GameButton';
import GamePanel, { GameWell } from './HUD/skin/GamePanel';
import { ON_COLOR, UI_SPRITES } from './HUD/skin/uiSkin';

/** The cross-section's styles, with its motion rules also scoped to the "Always animate" switch. */
const STYLE = motionCss(CROSS_SECTION_CSS);

// ─── GeologicalStratification ─────────────────────────────────────────────────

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
  countryFlag,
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
    // Read the position now: currentTarget is cleared once the event finishes dispatching.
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
  const complete = !loading && species.length > 0 && foundCount >= total;
  // Celebrate finishing the province, but only when it happens now (not when reopening a finished one).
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
        setCelebrate(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const metres = (m: number) => m.toLocaleString(i18n.language);
  const depthRange = (layer: (typeof LAYERS)[number]) => depthRangeText(layer, t, i18n.language);
  const pixelArt: CSSProperties = { imageRendering: 'pixelated', filter: theme.field || undefined };

  return (
    <div
      id="geological-stratification"
      className="lesson-motion absolute inset-0 z-20 flex flex-col overflow-y-auto overflow-x-hidden"
      style={{ animation: 'gs-fade-in 0.4s ease both' }}
    >
      {/* lesson-motion + motionCss: the "Always animate" setting also brings this scene to life. */}
      <style>{STYLE}</style>

      {/* ── XP Popups ── (not the pixel font: "XP" must stay legible) */}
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

      {/* ── Sticky Top HUD ── */}
      <div
        className="sticky top-0 z-30 flex shrink-0 items-center gap-2 px-3 py-2 sm:gap-3 sm:px-5"
        style={{
          background: 'linear-gradient(to bottom, rgba(8,12,20,0.88), rgba(8,12,20,0.6))',
          backdropFilter: 'blur(8px)',
        }}
      >
        <GameButton
          id="btn-back-from-stratigraphy"
          color="yellow"
          onClick={onBack}
          aria-label={t('backLabel')}
          icon={<GameIcon name="arrowLeft" size={22} />}
          className="min-w-[48px] shrink-0"
        >
          <span className="hidden sm:inline">{t('back')}</span>
        </GameButton>

        <SkinFrame
          skin="header"
          className="mx-auto flex min-h-[48px] min-w-0 max-w-xl flex-1 items-center gap-2 px-2"
          style={{ color: ON_COLOR.blue }}
        >
          <span className="shrink-0 text-xl leading-none">{countryFlag}</span>
          <div className="min-w-0 leading-tight">
            <h2 className="truncate text-sm font-extrabold tracking-wide">{provinceName}</h2>
            <p className="truncate text-[11px] font-semibold">
              {theme.region ? `${t(`regions.${theme.region}.name`)} · ${t('crossSection')}` : t('crossSection')}
            </p>
          </div>
        </SkinFrame>

        {total > LAYERS.length && (
          <GameWell
            className={`flex shrink-0 items-center gap-1 px-2 py-1 text-xs font-black tabular-nums ${complete ? 'shadow-[0_0_0_2px_#22c55e,0_0_12px_rgba(34,197,94,0.7)]' : ''}`}
          >
            <img src={complete ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty} alt="" aria-hidden="true" className="h-4 w-4" draggable={false} />
            <span aria-hidden="true">{t('foundCount', { found: foundCount, total })}</span>
            <span className="sr-only" role="status">{t('foundLabel', { found: foundCount, total })}</span>
          </GameWell>
        )}

        <GameWell className="hidden shrink-0 items-center gap-1 px-2 py-1 text-xs font-bold lg:flex">
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          {t('depthLegend')}
        </GameWell>
      </div>

      {/* ── Scrollable Cross-Section Content ── */}
      <div className="scroll-slim scroll-dark w-full flex-1 overflow-y-auto overflow-x-hidden bg-[#0a1628]">

        {/* 1. Sky, the region's landscape and the life on the surface */}
        <div className="relative z-10 w-full overflow-hidden" style={{ height: SKY_HEIGHT }}>
          <img
            src="/images/geology/background.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-bottom"
            style={pixelArt}
          />
          {theme.scene && (
            <SceneryCanvas
              scene={theme.scene}
              city={theme.city}
              className="absolute inset-0 h-full w-full object-cover object-bottom"
              style={pixelArt}
            />
          )}
          {theme.skyWash && <div aria-hidden="true" className="absolute inset-0" style={{ background: theme.skyWash }} />}

          {/* Drifting clouds, drawn at the sky art's pixel size (it scales by whichever side covers). */}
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

          <div className="absolute left-3 top-3 z-20 flex max-w-[min(85%,22rem)] flex-col items-start gap-1.5 sm:left-5 sm:top-4">
            {theme.region && (
              <SkinFrame skin="field" className="px-2.5 py-1.5 text-[#2b2f45] opacity-95">
                <p className="text-xs font-black uppercase tracking-wide">{t(`regions.${theme.region}.name`)}</p>
                <p className="text-xs font-semibold leading-snug">{t(`regions.${theme.region}.soil`)}</p>
                {theme.scene === 'city' && <p className="mt-0.5 text-xs font-semibold leading-snug">🏭 {t('scenes.city')}</p>}
                {theme.city && <p className="text-xs font-semibold leading-snug">🏙️ {t(`cities.${theme.city}`)}</p>}
              </SkinFrame>
            )}
            {weather && weatherKind && (
              <SkinFrame
                skin="field"
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-[#2b2f45] opacity-95"
                role="status"
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {!weather.isDay && weatherKind === 'clear' ? '🌙' : SKY_EMOJI[weatherKind]}
                </span>
                <span>
                  <span className="mr-1 rounded bg-[#dc2626] px-1 py-px text-[9px] font-black uppercase tracking-wide text-white">{t('liveBadge')}</span>
                  {t('liveWeather', {
                    sky: t(!weather.isDay && weatherKind === 'clear' ? 'weather:sky.clearNight' : `weather:sky.${weatherKind}`),
                    t: Math.round(weather.temperature),
                  })}
                </span>
              </SkinFrame>
            )}
          </div>

          <SurfaceLifeOverlay lifeList={surfaceLife} discoveredItems={found} onLifeClick={handleItemClick} />
        </div>

        {/* 2. The soil, stacked layer by layer so each can take the region's colour */}
        <div className="relative w-full">
          {SOIL_STACK.map((layer, i) => (
            <img
              key={layer.key}
              src={SOIL_IMG(layer.key)}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="relative block h-auto w-full"
              style={{ marginTop: `-${layer.overlap}%`, zIndex: i, filter: theme.soil[layer.key] || undefined, imageRendering: 'pixelated' }}
            />
          ))}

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
              <span className="absolute right-20 top-2 rounded-md bg-[#0b2545]/85 px-1.5 py-0.5 text-[10px] font-black text-[#bae6fd] sm:right-24">
                💧 {t('waterTable')}
              </span>
            </div>
          )}

          {/* Fade into the deep at the bottom of the bedrock. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-[12%] bg-gradient-to-b from-transparent to-[#0a1628]" />

          {/* ── Ore deposits buried in the parent material and bedrock ── */}
          <OreGroundOverlay minerals={groundMinerals} discoveredItems={found} justFound={justFound} onOreClick={handleItemClick} />

          {/* ── Layer hitboxes with colour-coded labels ── */}
          <div role="group" aria-label={t('layersLabel')}>
            {LAYERS.map((layer) => {
              const isDiscovered = found.has(layer.id);
              const name = t(`layers.${layer.key}.name`);
              return (
                <button
                  type="button"
                  key={layer.key}
                  aria-label={`${t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })} · ${depthRange(layer)}`}
                  className="absolute left-0 z-10 w-full cursor-pointer transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-300/80"
                  style={{ top: `${layer.top}%`, height: `${layer.bottom - layer.top}%` }}
                  onClick={(e) => handleItemClick({ species: { name: layer.id, type: 'LAYER' }, layerKey: layer.key }, e)}
                >
                  <SkinFrame
                    skin="field"
                    as="span"
                    aria-hidden="true"
                    className={`absolute left-2 top-1/2 flex max-w-[min(60%,16rem)] -translate-y-1/2 items-center gap-1.5 px-1.5 py-1 text-left text-[#2b2f45] transition-shadow sm:left-4 ${
                      isDiscovered ? 'shadow-[0_0_0_2px_#22c55e,0_0_14px_rgba(34,197,94,0.7)]' : 'opacity-90'
                    }`}
                  >
                    <SoilSwatch layer={layer.key} filter={theme.soil[layer.key]} />
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-[11px] font-bold sm:text-xs">{name}</span>
                      <span className="block text-[10px] font-semibold text-[#4a4f68]">{depthRange(layer)}</span>
                    </span>
                    <img
                      src={isDiscovered ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty}
                      alt=""
                      className="h-4 w-4 shrink-0"
                      draggable={false}
                    />
                  </SkinFrame>
                </button>
              );
            })}
          </div>

          {/* ── Depth ruler ── */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[6%] right-3 top-0 z-[15] w-14 sm:right-5">
            <div className="absolute bottom-0 right-1 top-0 w-1.5 rounded-full bg-white/70 shadow-[0_0_0_1px_rgba(43,47,69,0.6)]" />
            {[0, ...LAYERS.slice(1).map((l) => l.top)].map((top, i) => (
              <div key={top} className="absolute right-0 flex -translate-y-1/2 items-center gap-1" style={{ top: `${(top / 94) * 100}%` }}>
                <span className="rounded bg-[#0b2545]/80 px-1 text-[10px] font-black tabular-nums text-white">
                  {t('depth', { m: metres(LAYERS[i].from) })}
                </span>
                <span className="block h-0.5 w-3 rounded bg-white" />
              </div>
            ))}
            <span className="absolute -bottom-5 right-0 text-[10px] font-black uppercase tracking-wide text-white/80">{t('rulerLabel')}</span>
          </div>
        </div>

        {/* 3. Deeper still */}
        <div className="relative w-full bg-[#0a1628] px-4 pb-10 pt-6">
          <div className="mx-auto flex max-w-md flex-col items-center gap-1.5 text-center text-white/85">
            <GameIcon name="planet" size={40} />
            <p className="text-sm font-black">{t('deeper.title')}</p>
            <p className="text-xs leading-snug">{t('deeper.body')}</p>
            {onLearnLayers && (
              <GameButton size="sm" color="yellow" icon={<GameIcon name="book" size={18} />} onClick={onLearnLayers} className="mt-1 !normal-case !tracking-normal">
                {t('learnLayers')}
              </GameButton>
            )}
          </div>
        </div>
      </div>

      {/* ── Loading Overlay — fixed so it covers the viewport at any scroll pos ── */}
      {loading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: 'rgba(8,12,20,0.7)', backdropFilter: 'blur(4px)' }}>
          <GamePanel as="div" role="status" aria-live="polite" className="max-w-xs" bodyClassName="flex items-center gap-3 px-3 py-2">
            <Loader2 className="h-6 w-6 shrink-0 animate-spin text-[#2b6cb0]" aria-hidden="true" />
            <p className="text-sm font-bold">{t('loading')}</p>
          </GamePanel>
        </div>
      )}

      {/* ── Province complete ── */}
      {celebrate && !selectedCrop && <CompleteCelebration provinceName={provinceName} total={total} onClose={() => setCelebrate(false)} />}

      {/* ── Item Detail Modal — fixed so it covers the viewport at any scroll pos ── */}
      {selectedCrop && (
        <ItemDetailCard
          item={selectedCrop}
          theme={theme}
          discovered={found.has(itemKey(selectedCrop) ?? '')}
          reason={selectedCrop.species.id ? reasons.get(selectedCrop.species.id) : undefined}
          onClose={closeCard}
        />
      )}
    </div>
  );
}
