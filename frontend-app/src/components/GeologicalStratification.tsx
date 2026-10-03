import { useState, useEffect, useMemo, memo } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, Loader2 } from 'lucide-react';
import GameIcon from './HUD/skin/GameIcon';

import { useProvinceGeoData } from '../hooks/useProvinceGeoData';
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

/**
 * Soil layers over the stratification artwork. `id` is the discovery id sent to onInteract,
 * so it stays the original (English) name regardless of UI language.
 */
const LAYERS: ReadonlyArray<{ key: LayerKey; id: string; top: string; height: string }> = [
  { key: 'topsoil', id: 'Topsoil Horizon (A)', top: '15%', height: '15%' },
  { key: 'subsoil', id: 'Subsoil Horizon (B)', top: '30%', height: '25%' },
  { key: 'parent', id: 'Parent Material (C)', top: '55%', height: '30%' },
  { key: 'bedrock', id: 'Bedrock (R)', top: '85%', height: '15%' },
];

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

function DiscoveredBadge({ size = 24 }: { size?: number }) {
  return (
    <img
      src={UI_SPRITES.checkGreen}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="absolute -right-2 -top-2 z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
      style={{ width: size, height: size }}
    />
  );
}

// ─── Surface Life Overlay (Flora + Fauna) ──────────────────────────────────────

interface SurfaceLifeOverlayProps {
  lifeList: GeoItem[];
  discoveredItems: Set<string>;
  onLifeClick: ItemClickHandler;
}

const SurfaceLifeOverlay = memo(function SurfaceLifeOverlay({ lifeList, discoveredItems, onLifeClick }: SurfaceLifeOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  if (!lifeList || lifeList.length === 0) return null;

  return (
    <div className="pointer-events-none z-30 flex w-full items-end justify-around px-4 sm:px-12">
      {lifeList.map((item, i) => {
        const isDiscovered = discoveredItems.has(itemKey(item) ?? '');
        const isFlora = item.species.type === 'FLORA';

        return (
          <button
            type="button"
            key={item.id || i}
            aria-label={t('itemLabel', { name: speciesText(item, i18n.language).name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
            className={`group pointer-events-auto relative flex h-full min-h-[44px] min-w-[44px] translate-y-2 cursor-pointer flex-col items-center justify-end rounded-xl transition-transform hover:scale-110 sm:translate-y-4 ${FOCUS_RING}`}
            style={{
              // Only apply the floating animation to plants. Animals stay grounded.
              animation: isFlora ? `geo-float ${3 + (i % 2)}s ease-in-out infinite ${i * 0.2}s` : 'none',
            }}
            onClick={(e) => {
              e.stopPropagation();
              onLifeClick(item, e);
            }}
          >
            <NameTag name={speciesText(item, i18n.language).name} />

            <span className="relative block">
              {item.species.iconUrl ? (
                <img
                  src={item.species.iconUrl}
                  alt=""
                  className={`
                    object-contain filter transition-transform duration-200
                    ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(134,239,172,0.8)]'}
                    ${isFlora ? 'h-40 w-40 md:h-56 md:w-56' : 'mb-2 h-12 w-12 md:h-16 md:w-16'}
                  `}
                  draggable={false}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`${isFlora ? 'text-5xl md:text-7xl' : 'text-3xl md:text-4xl'} filter ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}
                >
                  {isFlora ? FALLBACK_ICON.FLORA : FALLBACK_ICON.FAUNA}
                </span>
              )}
              {isDiscovered && <DiscoveredBadge />}
            </span>
          </button>
        );
      })}
    </div>
  );
});

// ─── Ore Ground Overlay ───────────────────────────────────────────────────────

interface OreGroundOverlayProps {
  minerals: GeoItem[];
  discoveredItems: Set<string>;
  onOreClick: ItemClickHandler;
}

const OreGroundOverlay = memo(function OreGroundOverlay({ minerals, discoveredItems, onOreClick }: OreGroundOverlayProps) {
  const { t, i18n } = useTranslation('geology');
  const positions = useMemo(() => {
    return minerals.map((item) => {
      const seed = (item.id || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const rand = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };
      return {
        top: 55 + rand(1) * 40,
        left: 8 + rand(2) * 84,
        rotate: rand(3) * 24 - 12,
        size: 44 + rand(4) * 20,
      };
    });
  }, [minerals]);

  if (!minerals || minerals.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {minerals.map((item, i) => {
        const pos = positions[i];
        const isDiscovered = discoveredItems.has(itemKey(item) ?? '');

        return (
          <button
            type="button"
            key={item.id || i}
            aria-label={t('itemLabel', { name: speciesText(item, i18n.language).name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
            className={`group pointer-events-auto absolute flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl transition-transform hover:scale-110 ${FOCUS_RING}`}
            style={{
              top: `${pos.top}%`,
              left: `${pos.left}%`,
              transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onOreClick(item, e);
            }}
          >
            <NameTag name={speciesText(item, i18n.language).name} offset="-top-9" />

            <span className="relative block">
              {item.species.iconUrl ? (
                <img
                  src={item.species.iconUrl}
                  alt=""
                  style={{ width: pos.size, height: pos.size }}
                  className={`object-contain filter transition-transform duration-200 ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(251,191,36,0.7)]'}`}
                  draggable={false}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`text-3xl filter transition-transform duration-200 ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}
                >
                  {FALLBACK_ICON.MINERAL}
                </span>
              )}
              {isDiscovered && <DiscoveredBadge size={20} />}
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
  countryFlag: string;
  onBack: () => void;
  onInteract?: (itemId: string) => Promise<void>;
}

export default function GeologicalStratification({
  provinceSlug,
  provinceName,
  countryFlag,
  onBack,
  onInteract,
}: GeologicalStratificationProps) {
  const { t, i18n } = useTranslation('geology');
  const { data, loading } = useProvinceGeoData(provinceSlug);

  const [selectedCrop, setSelectedCrop] = useState<GeoItem | null>(null);
  const [discoveredItems, setDiscoveredItems] = useState<Set<string>>(new Set());
  const [xpPopups, setXpPopups] = useState<Array<{ id: number; x: number; y: number }>>([]);
  // One random seed per mount keeps the surface-life order shuffled but render pure.
  const [shuffleSeed] = useState(() => Math.random());

  const handleItemClick = async (item: GeoItem, e?: ReactMouseEvent<HTMLElement>) => {
    setSelectedCrop(item);
    // Read the position now: currentTarget is cleared once the event finishes dispatching.
    const point = e ? popupPoint(e) : null;
    const itemId = itemKey(item);
    if (itemId && !discoveredItems.has(itemId)) {
      setDiscoveredItems(prev => new Set(prev).add(itemId));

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
    }
  };

  const species: GeoItem[] = useMemo(() => data?.species ?? [], [data?.species]);
  const surfaceFlora = useMemo(() => species.filter((s) => s.species.type === 'FLORA'), [species]);
  const surfaceFauna = useMemo(() => species.filter((s) => s.species.type === 'FAUNA'), [species]);
  const surfaceLife = useMemo(
    () => seededShuffle([...surfaceFlora, ...surfaceFauna], shuffleSeed),
    [surfaceFlora, surfaceFauna, shuffleSeed]
  );
  const groundMinerals = useMemo(() => species.filter((s) => s.species.type === 'MINERAL'), [species]);

  // Dismiss modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCrop(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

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
  const selectedDiscovered = selectedCrop ? discoveredItems.has(itemKey(selectedCrop) ?? '') : false;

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
        @keyframes geo-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes phud-xp-float {
          0% { transform: translate(-50%, -100%) scale(0.8); opacity: 0; }
          15% { transform: translate(-50%, -150%) scale(1.2); opacity: 1; }
          100% { transform: translate(-50%, -300%) scale(1); opacity: 0; }
        }
        /* Hide scrollbar chrome but keep scrolling functional */
        #geological-stratification::-webkit-scrollbar { width: 6px; }
        #geological-stratification::-webkit-scrollbar-track { background: transparent; }
        #geological-stratification::-webkit-scrollbar-thumb { background: rgba(134,239,172,0.25); border-radius: 3px; }
      `}</style>

      {/* ── XP Popups ── (Inter, not the pixel font: "XP" must stay legible) */}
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
            <p className="truncate text-[11px] font-semibold">{t('crossSection')}</p>
          </div>
        </SkinFrame>

        <GameWell className="hidden shrink-0 items-center gap-1 px-2 py-1 text-xs font-bold sm:flex">
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          {t('depthLegend')}
        </GameWell>
      </div>

      {/* ── Scrollable Cross-Section Content ── */}
      <div className="custom-scrollbar w-full flex-1 overflow-y-auto overflow-x-hidden bg-[#0a1628]">

        {/* 1. Sky & Crops (The space above the ground) */}
        <div
          className="relative flex h-[420px] w-full items-end justify-center bg-[length:100%_100%] bg-bottom bg-no-repeat pb-2"
          style={{
            backgroundImage: 'url("/images/geology/background.png")',
            imageRendering: 'pixelated', // Keeps pixel art crisp on large screens
            zIndex: 10,
          }}
        >
          {/* Interactive crops and fauna sit at the bottom edge of this container */}
          <SurfaceLifeOverlay lifeList={surfaceLife} discoveredItems={discoveredItems} onLifeClick={handleItemClick} />
        </div>

        {/* 2. The Seamless Soil Image with Hitboxes */}
        <div className="relative w-full" style={{ zIndex: 0, marginTop: '-6%' }}>

          {/* The Single Master Image (decorative: each layer below is its own labelled button) */}
          <img
            src="/images/geology/stratification.webp"
            alt=""
            className="block h-auto w-full"
            draggable={false}
          />

          {/* ── Ore deposits scattered across Parent Material + Bedrock ── */}
          <OreGroundOverlay minerals={groundMinerals} discoveredItems={discoveredItems} onOreClick={handleItemClick} />

          {/* ── Layer hitboxes, each tagged with a small pack label ── */}
          <div role="group" aria-label={t('layersLabel')}>
            {LAYERS.map((layer) => {
              const isDiscovered = discoveredItems.has(layer.id);
              const name = t(`layers.${layer.key}.name`);
              return (
                <button
                  type="button"
                  key={layer.key}
                  aria-label={t('itemLabel', { name, status: isDiscovered ? t('discovered') : t('notDiscovered') })}
                  className="absolute left-0 z-10 w-full cursor-pointer transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-300/80"
                  style={{ top: layer.top, height: layer.height }}
                  onClick={(e) => handleItemClick({ species: { name: layer.id, type: 'LAYER' }, layerKey: layer.key }, e)}
                >
                  <SkinFrame
                    skin="field"
                    as="span"
                    aria-hidden="true"
                    className="absolute left-2 top-1/2 flex max-w-[70%] -translate-y-1/2 items-center gap-1 px-1.5 py-0.5 text-[11px] font-bold text-[#2b2f45] opacity-90 sm:text-xs"
                  >
                    <img
                      src={isDiscovered ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty}
                      alt=""
                      className="h-4 w-4 shrink-0"
                      draggable={false}
                    />
                    <span className="truncate">{name}</span>
                  </SkinFrame>
                </button>
              );
            })}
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

      {/* ── Item Detail Modal — fixed so it covers the viewport at any scroll pos ── */}
      {selectedCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCrop(null)}
        >
          <GamePanel
            as="div"
            role="dialog"
            aria-modal="true"
            aria-labelledby="geo-item-title"
            title={t(`kind.${selectedKind ?? 'unknown'}`)}
            headerColor={selectedKind === 'MINERAL' || selectedKind === 'LAYER' ? 'yellow' : 'green'}
            headerExtra={
              <GameIconButton label={t('close')} sprite="close" size={44} autoFocus onClick={() => setSelectedCrop(null)} />
            }
            className="w-full max-w-sm"
            bodyClassName="flex flex-col gap-3"
            onClick={(e: ReactMouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <GameWell className="flex h-16 w-16 shrink-0 items-center justify-center p-1">
                {selectedCrop.species.iconUrl ? (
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

            <GameWell className="custom-scrollbar max-h-60 overflow-y-auto px-3 py-2 text-sm leading-relaxed">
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
            </GameWell>
          </GamePanel>
        </div>
      )}
    </div>
  );
}
