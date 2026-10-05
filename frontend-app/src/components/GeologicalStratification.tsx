import { useState, useEffect, useMemo, memo } from 'react';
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
import type { SoilLayerKey } from '../config/crossSectionThemes';
import SceneryCanvas from './geology/SceneryCanvas';
import PixelImg from './geology/PixelImg';
import RootsCanvas from './geology/RootsCanvas';
import type { RootDepth } from './geology/RootsCanvas';
import WeatherOverlay from './geology/WeatherOverlay';
import { SKY_EMOJI, useLiveWeather } from '../hooks/useLiveWeather';
import { skyKind } from '../utils/weatherExplain';
import SkinFrame from './HUD/skin/SkinFrame';
import GameButton from './HUD/skin/GameButton';
import GameIconButton from './HUD/skin/GameIconButton';
import GamePanel, { GameWell } from './HUD/skin/GamePanel';
import { buttonPiece, ON_COLOR, UI_SPRITES } from './HUD/skin/uiSkin';

// ─── Types ────────────────────────────────────────────────────────────────────

type GeoKind = 'FLORA' | 'FAUNA' | 'MINERAL' | 'LAYER';
type LayerKey = 'topsoil' | 'subsoil' | 'parent' | 'bedrock';

/** Anything the player can inspect: backend species/minerals, or one of the static soil layers. */
interface GeoItem {
  id?: string;
  species: {
    id?: string;
    name: string;
    description?: string;
    type?: GeoKind;
    iconUrl?: string;
    /** Vietnamese name/description (null when not translated). */
    nameVi?: string | null;
    descriptionVi?: string | null;
  };
  regionalDescription?: string;
  /** Static soil layers only: translation key for the display name/description. */
  layerKey?: LayerKey;
}

type ItemClickHandler = (item: GeoItem, e: ReactMouseEvent<HTMLElement>) => void;

const XP_PER_DISCOVERY = 15;

const SOIL_IMG = (key: SoilLayerKey) => `/images/geology/layers/${key}.webp`;

/**
 * Soil art stacked top to bottom, drawn on the sky's 576px-wide pixel grid (resampled from 1600px
 * originals). Every wavy top edge overlaps the layer above by `overlap`, in % of the width so it
 * scales with the image; the stack is about 1545/1600 of the width tall at any size.
 */
const SOIL_STACK: ReadonlyArray<{ key: SoilLayerKey; overlap: number }> = [
  { key: 'organic', overlap: 0 },
  { key: 'topsoil', overlap: 70 / 16 },
  { key: 'subsoil', overlap: 36 / 16 },
  { key: 'parent', overlap: 44 / 16 },
  { key: 'bedrock', overlap: 24 / 16 },
];

/**
 * The four soil layers the player can discover. `id` is the discovery id sent to onInteract, so it
 * stays the original (English) name regardless of UI language. `top`/`bottom` are % of the soil
 * stack's height (measured where the wavy edges meet); `from`/`to` are typical depths in metres.
 */
const LAYERS: ReadonlyArray<{ key: LayerKey; id: string; top: number; bottom: number; from: number; to: number | null }> = [
  { key: 'topsoil', id: 'Topsoil Horizon (A)', top: 3.69, bottom: 24.53, from: 0, to: 0.3 },
  { key: 'subsoil', id: 'Subsoil Horizon (B)', top: 24.53, bottom: 49.51, from: 0.3, to: 1 },
  { key: 'parent', id: 'Parent Material (C)', top: 49.51, bottom: 81.68, from: 1, to: 2 },
  { key: 'bedrock', id: 'Bedrock (R)', top: 81.68, bottom: 100, from: 2, to: null },
];

/** Height of the sky and field above the ground; the art keeps its shape (cover, not stretch). */
const SKY_HEIGHT = 'clamp(360px, 40vw, 560px)';

/** Pixel clouds drifting across the sky: sprite, width in sky-art pixels, height in the sky, speed. */
const CLOUDS = [
  { src: '/images/geology/cloud-3.png', px: 58, top: '7%', left: '12%', duration: 140, delay: -30 },
  { src: '/images/geology/cloud-1.png', px: 46, top: '16%', left: '58%', duration: 110, delay: -70 },
  { src: '/images/geology/cloud-2.png', px: 34, top: '25%', left: '84%', duration: 90, delay: -10 },
];

/**
 * How big each crop is drawn, so rice isn't as tall as a durian tree: herbs and grains, bushes and
 * canes, trees. By the English name (the API's stable name); anything unknown counts as a bush.
 */
type PlantSize = 'small' | 'medium' | 'large';
const PLANT_SIZE: Record<string, PlantSize> = {
  'Paddy Rice / Grains': 'small', 'Green Onion': 'small', 'Onion / Garlic': 'small', 'Pineapple': 'small', 'Mountain Ginseng': 'small',
  'Cassava': 'medium', 'Maize / Corn': 'medium', 'Coffee Plant': 'medium', 'Tea Leaves': 'medium', 'Black Pepper': 'medium',
  'Dragonfruit': 'medium', 'Sugarcane': 'medium', 'Black Cardamom': 'medium', 'Golden Camellia': 'medium',
  'Cashew Nut': 'large', 'Fruit Orchards': 'large', 'Durian': 'large', 'Longan': 'large', 'Mango': 'large',
  'Citrus / Oranges': 'large', 'Palm / Coconut': 'large', 'Rambutan': 'large', 'Rubber Tree': 'large', 'Star Anise': 'large',
};
/** Pixel grid each size is redrawn on, so one art pixel is about the same size as the sky's. */
const PLANT_GRID: Record<PlantSize, number> = { small: 36, medium: 50, large: 64 };
const ANIMAL_GRID = 32;
const ORE_GRID = 20;

/** Sets --plant (the art's box size) per size, phone then desktop. */
const PLANT_BOX: Record<PlantSize, string> = {
  small: '[--plant:6rem] md:[--plant:8rem]',
  medium: '[--plant:8rem] md:[--plant:11rem]',
  large: '[--plant:10rem] md:[--plant:14rem]',
};

const FALLBACK_ICON: Record<GeoKind, string> = { FLORA: '🌿', FAUNA: '🐄', MINERAL: '💎', LAYER: '🪨' };

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80';

/** A species' name and description in the UI language (English when not translated). */
function speciesText(item: GeoItem, lang: string): { name: string; description?: string } {
  const vi = lang.startsWith('vi');
  return {
    name: vi && item.species.nameVi ? item.species.nameVi : item.species.name,
    description: vi && item.species.descriptionVi ? item.species.descriptionVi : item.regionalDescription || item.species.description,
  };
}

function itemKey(item: GeoItem): string | undefined {
  return item.id || item.species?.name;
}

/** Deterministic Fisher-Yates shuffle (Park-Miller PRNG) so render stays pure. */
function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  let s = Math.floor(seed * 2147483646) + 1;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Where to show the XP popup: the pointer, or the element's centre for keyboard clicks. */
function popupPoint(e: ReactMouseEvent<HTMLElement>): { x: number; y: number } {
  if (e.detail === 0 || (e.clientX === 0 && e.clientY === 0)) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: e.clientX, y: e.clientY };
}

// ─── Small pieces ─────────────────────────────────────────────────────────────

/** Hover/focus name tag in a white pack field. Decorative: the button carries the accessible name. */
function NameTag({ name, offset = '-top-10' }: { name: string; offset?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${offset} left-1/2 z-40 -translate-x-1/2 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100`}
    >
      <SkinFrame skin="field" as="span" className="block px-2 py-0.5 text-xs font-bold text-[#2b2f45]">
        {name}
      </SkinFrame>
    </span>
  );
}

function DiscoveredBadge({ size = 24, className = '-right-2 -top-2' }: { size?: number; className?: string }) {
  return (
    <img
      src={UI_SPRITES.checkGreen}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`absolute z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** A soft shadow where something stands on the ground. */
function GroundShadow({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/25 blur-[2px] ${className}`}
    />
  );
}

/** How deep each size of plant roots: herbs stay in the topsoil, bushes reach the subsoil, trees go deep. */
const ROOT_DEPTH: Record<PlantSize, RootDepth> = { small: 'shallow', medium: 'medium', large: 'deep' };

/** A swatch of a soil layer's own texture, tinted like the layer, for its label. */
function SoilSwatch({ layer, filter }: { layer: SoilLayerKey; filter: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-5 w-5 shrink-0 rounded-md ring-2 ring-[#2b2f45]/60"
      style={{ backgroundImage: `url("${SOIL_IMG(layer)}")`, backgroundSize: '600% auto', backgroundPosition: '40% 70%', filter, imageRendering: 'pixelated' }}
    />
  );
}

// ─── Surface Life Overlay (Flora + Fauna) ──────────────────────────────────────

interface SurfaceLifeOverlayProps {
  lifeList: GeoItem[];
  discoveredItems: Set<string>;
  onLifeClick: ItemClickHandler;
}

/** Plants stand in a back row and sway from the base; animals stand in front of them. */
const SurfaceLifeOverlay = memo(function SurfaceLifeOverlay({ lifeList, discoveredItems, onLifeClick }: SurfaceLifeOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  if (!lifeList || lifeList.length === 0) return null;
  const plants = lifeList.filter((item) => item.species.type === 'FLORA');
  const animals = lifeList.filter((item) => item.species.type !== 'FLORA');

  // Busy provinces shrink their plants so they share the width.
  const plantBox = `min(var(--plant), calc((100vw - 2rem) / ${Math.max(plants.length, 1)}))`;

  const lifeButton = (item: GeoItem, i: number, isFlora: boolean) => {
    const isDiscovered = discoveredItems.has(itemKey(item) ?? '');
    const name = speciesText(item, i18n.language).name;
    const size = PLANT_SIZE[item.species.name] ?? 'medium';
    return (
      <button
        type="button"
        key={item.id || `${item.species.name}-${i}`}
        aria-label={t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
        className={`group pointer-events-auto relative flex min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center justify-end rounded-xl transition-transform hover:scale-110 ${isFlora ? PLANT_BOX[size] : ''} ${FOCUS_RING}`}
        onClick={(e) => {
          e.stopPropagation();
          onLifeClick(item, e);
        }}
      >
        <NameTag name={name} />
        {/* The art has transparent padding below the plant: the shadow sits at its visible base. */}
        <GroundShadow className={isFlora ? 'bottom-[9%] h-3 w-1/2' : 'bottom-[6%] h-2.5 w-3/4'} />
        <span
          className="relative block origin-bottom"
          style={isFlora ? { animation: `geo-sway ${4 + (i % 3)}s ease-in-out ${-i * 0.9}s infinite` } : undefined}
        >
          {item.species.iconUrl ? (
            <PixelImg
              src={item.species.iconUrl}
              grid={isFlora ? PLANT_GRID[size] : ANIMAL_GRID}
              className={`
                object-contain filter transition-[filter] duration-200
                ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(134,239,172,0.8)]'}
                ${isFlora ? '' : 'h-20 w-20 md:h-28 md:w-28'}
              `}
              style={isFlora ? { width: plantBox, height: plantBox } : undefined}
              draggable={false}
            />
          ) : (
            <span
              aria-hidden="true"
              className={`${isFlora ? 'text-5xl md:text-7xl' : 'text-4xl md:text-5xl'} filter ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}
            >
              {isFlora ? FALLBACK_ICON.FLORA : FALLBACK_ICON.FAUNA}
            </span>
          )}
          {/* Plant art is padded: tick it near the base, where the plant actually is. */}
          {isDiscovered && <DiscoveredBadge className={isFlora ? 'bottom-[14%] right-[16%]' : '-right-2 -top-2'} />}
        </span>
      </button>
    );
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
      <div
        className="grid w-full translate-y-2 items-end justify-items-center px-4 sm:translate-y-4 sm:px-12"
        style={{ gridTemplateColumns: `repeat(${Math.max(plants.length, 1)}, minmax(0, 1fr))` }}
      >
        {plants.map((item, i) => lifeButton(item, i, true))}
      </div>
      {animals.length > 0 && (
        <div className="absolute inset-x-0 bottom-1 z-10 flex items-end justify-evenly px-8 sm:bottom-2 sm:px-24">
          {animals.map((item, i) => lifeButton(item, i, false))}
        </div>
      )}
    </div>
  );
});

// ─── Ore Ground Overlay ───────────────────────────────────────────────────────

interface OreGroundOverlayProps {
  minerals: GeoItem[];
  discoveredItems: Set<string>;
  /** Found during this visit: plays the dig-up animation once. */
  justFound: Set<string>;
  onOreClick: ItemClickHandler;
}

/** Space kept free for the layer labels (left) and the depth ruler (right). */
const ORE_LEFT = 'max(220px, 40%)';
const ORE_RIGHT = '72px';

/**
 * Minerals buried in the parent material and bedrock: dark shapes with a sparkle until found,
 * then dug up in colour. Each gets its own slice of the width so they never pile up or cover a label.
 */
const OreGroundOverlay = memo(function OreGroundOverlay({ minerals, discoveredItems, justFound, onOreClick }: OreGroundOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  const positions = useMemo(() => {
    return minerals.map((item, i) => {
      const seed = (item.id || item.species.name).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const rand = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };
      const slot = (i + 0.5 + (rand(2) - 0.5) * 0.5) / minerals.length;
      return {
        top: 57 + rand(1) * 36,
        left: `calc(${ORE_LEFT} + (100% - ${ORE_LEFT} - ${ORE_RIGHT}) * ${slot.toFixed(3)})`,
        rotate: rand(3) * 24 - 12,
        size: 46 + rand(4) * 18,
      };
    });
  }, [minerals]);

  if (!minerals || minerals.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {minerals.map((item, i) => {
        const pos = positions[i];
        const key = itemKey(item) ?? '';
        const isDiscovered = discoveredItems.has(key);
        const name = speciesText(item, i18n.language).name;

        return (
          <button
            type="button"
            key={item.id || i}
            aria-label={t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
            className={`group pointer-events-auto absolute flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl transition-transform hover:scale-110 ${FOCUS_RING}`}
            style={{ top: `${pos.top}%`, left: pos.left, transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)` }}
            onClick={(e) => {
              e.stopPropagation();
              onOreClick(item, e);
            }}
          >
            {isDiscovered && <NameTag name={name} offset="-top-9" />}

            <span className={`relative block ${justFound.has(key) ? 'geo-dig-up' : ''}`}>
              {item.species.iconUrl ? (
                <PixelImg
                  src={item.species.iconUrl}
                  grid={ORE_GRID}
                  style={{ width: pos.size, height: pos.size }}
                  className={`object-contain transition-[filter] duration-300 ${
                    isDiscovered
                      ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : 'opacity-80 [filter:brightness(0.15)_saturate(0)] group-hover:[filter:brightness(0.35)_saturate(0)_drop-shadow(0_0_8px_rgba(251,191,36,0.8))]'
                  }`}
                  draggable={false}
                />
              ) : (
                <span aria-hidden="true" className={`text-3xl ${isDiscovered ? '' : 'opacity-60 grayscale'}`}>
                  {FALLBACK_ICON.MINERAL}
                </span>
              )}
              {isDiscovered ? (
                <DiscoveredBadge size={20} />
              ) : (
                // Something is buried here.
                <span aria-hidden="true" className="geo-twinkle absolute -right-1 -top-2 text-lg leading-none text-[#fde68a] drop-shadow-[0_0_4px_rgba(253,230,138,0.9)]">
                  ✦
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
});

// ─── GeologicalStratification ─────────────────────────────────────────────────

interface GeologicalStratificationProps {
  provinceSlug: string;
  provinceName: string;
  /** The province's centre, for its live weather (none: the usual sunny sky). */
  center?: { lat: number; lng: number } | null;
  countryFlag: string;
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
  onBack,
  onInteract,
  onLearnLayers,
}: GeologicalStratificationProps) {
  const { t, i18n } = useTranslation(['geology', 'weather']);
  const { data, loading } = useProvinceGeoData(provinceSlug);
  const weather = useLiveWeather(center?.lat, center?.lng);
  const weatherKind = weather ? skyKind(weather.weatherCode) : null;
  const theme = useMemo(() => crossSectionTheme(provinceSlug), [provinceSlug]);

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
  const depthRange = (layer: (typeof LAYERS)[number]) =>
    layer.to === null ? t('depthBelow', { m: metres(layer.from) }) : t('depthRange', { from: metres(layer.from), to: metres(layer.to) });

  const selectedKind: GeoKind | undefined = selectedCrop?.species.type;
  const selectedName = selectedCrop
    ? selectedCrop.layerKey
      ? t(`layers.${selectedCrop.layerKey}.name`)
      : speciesText(selectedCrop, i18n.language).name
    : '';
  const selectedDescription = selectedCrop
    ? selectedCrop.layerKey
      ? t(`layers.${selectedCrop.layerKey}.description`)
      : speciesText(selectedCrop, i18n.language).description ||
        t('fallbackDescription', { kind: t(`fallbackKind.${selectedKind ?? 'unknown'}`) })
    : '';
  const selectedDiscovered = selectedCrop ? found.has(itemKey(selectedCrop) ?? '') : false;
  const selectedReason = selectedCrop?.species.id ? reasons.get(selectedCrop.species.id) : undefined;
  const vi = i18n.language.startsWith('vi');
  const pixelArt: CSSProperties = { imageRendering: 'pixelated', filter: theme.field || undefined };

  return (
    <div
      id="geological-stratification"
      className="absolute inset-0 z-20 flex flex-col overflow-y-auto overflow-x-hidden"
      style={{ animation: 'gs-fade-in 0.4s ease both' }}
    >
      <style>{`
        @keyframes gs-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes geo-sway {
          0%, 100% { transform: rotate(-1.6deg); }
          50% { transform: rotate(1.6deg); }
        }
        @keyframes geo-cloud-drift {
          from { transform: translateX(-70vw); }
          to   { transform: translateX(70vw); }
        }
        @keyframes geo-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.7) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.15) rotate(20deg); }
        }
        @keyframes geo-dig-up {
          0% { transform: translateY(14px) scale(0.5); opacity: 0.4; }
          55% { transform: translateY(-10px) scale(1.2); opacity: 1; }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes phud-xp-float {
          0% { transform: translate(-50%, -100%) scale(0.8); opacity: 0; }
          15% { transform: translate(-50%, -150%) scale(1.2); opacity: 1; }
          100% { transform: translate(-50%, -300%) scale(1); opacity: 0; }
        }
        .geo-dig-up { animation: geo-dig-up 0.7s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
        .geo-twinkle { animation: geo-twinkle 1.8s ease-in-out infinite; }
        @keyframes geo-water { from { background-position: 0 0; } to { background-position: 52px 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .geo-water { animation: geo-water 3s linear infinite; }
        }
        @keyframes geo-confetti {
          0% { transform: translateY(-5vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0.8; }
        }
        .geo-confetti { opacity: 0; }
        @media (prefers-reduced-motion: no-preference) {
          .geo-confetti { animation: geo-confetti 2.6s ease-in forwards; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .geo-cloud { animation: geo-cloud-drift linear infinite; }
        }
      `}</style>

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
          {theme.region && (
            <SceneryCanvas
              region={theme.region}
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

          {weather && <WeatherOverlay probe={weather} />}

          <div className="absolute left-3 top-3 z-20 flex max-w-[min(85%,22rem)] flex-col items-start gap-1.5 sm:left-5 sm:top-4">
            {theme.region && (
              <SkinFrame skin="field" className="px-2.5 py-1.5 text-[#2b2f45] opacity-95">
                <p className="text-xs font-black uppercase tracking-wide">{t(`regions.${theme.region}.name`)}</p>
                <p className="text-xs font-semibold leading-snug">{t(`regions.${theme.region}.soil`)}</p>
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
      {celebrate && !selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={() => setCelebrate(false)}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 36 }, (_, i) => (
              <span
                key={i}
                className="geo-confetti absolute top-0 block h-3 w-2 rounded-sm"
                style={{
                  left: `${(i * 37) % 100}%`,
                  background: ['#fde047', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'][i % 5],
                  animationDelay: `${(i % 9) * 0.18}s`,
                  animationDuration: `${2.4 + (i % 5) * 0.35}s`,
                }}
              />
            ))}
          </div>
          <GamePanel
            as="div"
            role="dialog"
            aria-modal="true"
            aria-labelledby="geo-complete-title"
            title={t('complete.title')}
            headerColor="green"
            className="relative w-full max-w-sm motion-safe:animate-pop-in"
            bodyClassName="flex flex-col items-center gap-3 text-center"
            onClick={(e: ReactMouseEvent) => e.stopPropagation()}
          >
            <span aria-hidden="true" className="text-5xl">🏆</span>
            <p id="geo-complete-title" className="text-sm font-bold leading-snug text-[#2b2f45]">
              {t('complete.body', { name: provinceName, total })}
            </p>
            <GameButton color="yellow" autoFocus onClick={() => setCelebrate(false)}>
              {t('complete.close')}
            </GameButton>
          </GamePanel>
        </div>
      )}

      {/* ── Item Detail Modal — fixed so it covers the viewport at any scroll pos ── */}
      {selectedCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeCard}
        >
          <GamePanel
            as="div"
            role="dialog"
            aria-modal="true"
            aria-labelledby="geo-item-title"
            title={t(`kind.${selectedKind ?? 'unknown'}`)}
            headerColor={selectedKind === 'MINERAL' || selectedKind === 'LAYER' ? 'yellow' : 'green'}
            headerExtra={
              <GameIconButton label={t('close')} sprite="close" size={44} autoFocus onClick={closeCard} />
            }
            className="w-full max-w-sm"
            bodyClassName="flex flex-col gap-3"
            onClick={(e: ReactMouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <GameWell className="flex h-16 w-16 shrink-0 items-center justify-center p-1">
                {selectedCrop.layerKey ? (
                  <span
                    aria-hidden="true"
                    className="block h-full w-full rounded-md"
                    style={{
                      backgroundImage: `url("${SOIL_IMG(selectedCrop.layerKey)}")`,
                      backgroundSize: '400% auto',
                      backgroundPosition: '40% 70%',
                      filter: theme.soil[selectedCrop.layerKey] || undefined,
                      imageRendering: 'pixelated',
                    }}
                  />
                ) : selectedCrop.species.iconUrl ? (
                  <img src={selectedCrop.species.iconUrl} alt="" className="h-full w-full object-contain drop-shadow-md" />
                ) : (
                  <span aria-hidden="true" className="text-3xl">{FALLBACK_ICON[selectedKind ?? 'FLORA']}</span>
                )}
              </GameWell>
              <div className="min-w-0">
                <h3 id="geo-item-title" className="break-words text-lg font-extrabold leading-tight text-[#2b2f45]">
                  {selectedName}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#2b2f45]">
                  <img
                    src={selectedDiscovered ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty}
                    alt=""
                    className="h-5 w-5"
                  />
                  {selectedDiscovered ? t('discovered') : t('notDiscovered')}
                </p>
              </div>
            </div>

            <GameWell className="scroll-slim max-h-60 overflow-y-auto px-3 py-2 text-sm leading-relaxed">
              {!selectedCrop.layerKey && selectedCrop.regionalDescription && (
                <SkinFrame
                  skin={buttonPiece('yellow', 'rectangle', 'flat', 0.25)}
                  as="span"
                  className="mb-2 inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-extrabold uppercase"
                  style={{ color: ON_COLOR.yellow }}
                >
                  <span aria-hidden="true">📍</span>
                  {t('localFact')}
                </SkinFrame>
              )}
              <p>{selectedDescription}</p>
              {selectedReason && (
                <div className="mt-3 rounded-lg bg-[#e8f6e9] px-2.5 py-2 ring-1 ring-[#22c55e]/50">
                  <p className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#166534]">
                    <span aria-hidden="true">🌏</span>
                    {t('whyHere')}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#2b2f45]">{vi ? selectedReason.reasonVi : selectedReason.reasonEn}</p>
                  <p className="mt-1 text-[13px] leading-snug text-[#2b2f45]">{vi ? selectedReason.factVi : selectedReason.factEn}</p>
                </div>
              )}
              {selectedCrop.layerKey && (
                <p className="mt-2 text-xs font-semibold text-[#4a4f68]">
                  {t('depthLine', { range: depthRange(LAYERS.find((l) => l.key === selectedCrop.layerKey)!) })}
                  {theme.region && ` · ${t('regionNote', { soil: t(`regions.${theme.region}.soil`) })}`}
                </p>
              )}
            </GameWell>
          </GamePanel>
        </div>
      )}
    </div>
  );
}
