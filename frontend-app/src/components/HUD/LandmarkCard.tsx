import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, ExternalLink, Moon, RotateCw, Sun, Sunset, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import type { CardStamp } from '../../hooks/usePassport';
import type { GraphicsTier } from '../../hooks/useWeather';
import { localized } from '../../services/landmarkApi';
import type { LandmarkDetail } from '../../services/landmarkApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { MAI_CHIBI } from './skin/uiSkin';
import type { MaiExpression } from './skin/uiSkin';
import {
  ClockworkCrownGear,
  DomeCabinetFrame,
  DomeCloseStud,
  DomeDragStud,
  FallbackMonumentArt,
  Gyroscope3DEmblem,
  LiveCompassMedallion,
  PassportInkStamp,
  WaxStorySeal,
} from './landmark/LandmarkDomeArt';
import './landmark/landmarkStereoscope.css';

type Props = {
  detail: LandmarkDetail | null;
  loading: boolean;
  error: boolean;
  in3D: boolean;
  orbiting: boolean;
  onRetry: () => void;
  onClose: () => void;
  onView3D: () => void;
  onExit3D: () => void;
  onResumeOrbit: () => void;
  /** Passport stamp for this landmark (null while stamping, or for guests). */
  stamp?: CardStamp | null;
  /** Player's graphics quality tier; `'low'` pauses continuous ambient animations. */
  graphicsTier?: GraphicsTier;
  /** Midnight-velvet starry atlas theme when the dark weather map style is active. */
  night?: boolean;
};

type LensMood = 'day' | 'sunset' | 'mystic';
const LENS_ORDER: readonly LensMood[] = ['day', 'sunset', 'mystic'];
const MAI_MOODS: readonly MaiExpression[] = ['starry', 'amazed', 'cheer', 'smile', 'cozy'];
const PHOTO_GLYPHS = ['✨', '⭐', '🏛️', '🌟'] as const;

const GOLD_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-24px', dy: '-18px' },
  { dx: '24px', dy: '-16px' },
  { dx: '-28px', dy: '4px' },
  { dx: '28px', dy: '4px' },
  { dx: '-14px', dy: '22px' },
  { dx: '16px', dy: '20px' },
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Splits a long Wikipedia landmark description into crisp, kid-friendly 1–2 sentence
 * story bites (~130 chars max) so the card stays scroll-free and fun to flip through!
 */
function paginateDescription(text: string | null): string[] {
  if (!text) return [];
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 150) return [clean];

  const sentences = clean.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const pages: string[] = [];
  let current = '';

  for (const s of sentences) {
    if (!current) {
      current = s;
    } else if ((current + ' ' + s).length <= 155) {
      current += ' ' + s;
    } else {
      pages.push(current);
      current = s;
    }
  }
  if (current) pages.push(current);
  return pages.length > 0 ? pages : [clean];
}

/**
 * LandmarkCard — Clockwork Explorer's Dome Stereoscope & Collapsible 3D Mini-Dock.
 *
 * Packed with tactile explorer toys:
 *   1. Clickable wind-up Clockwork Crown Gear at the dome apex
 *   2. Tap-anywhere Monument Stereoscope (shutter flash + radial golden sparkles)
 *   3. 3-Mood Optical Brass Lens Switcher (Daylight · Golden Sunset · Starlit)
 *   4. Interactive Re-Slam Passport Ink Stamp with crimson splash droplets
 *   5. Clickable 720°-Spinning Compass Rose that copies coordinates
 *   6. Bite-sized Paginated Mai Story Note with slamming Crimson Wax Discovery Seal
 *   7. Collapsible Brass 3D Camera Mini-Dock when orbiting in 3D
 */
export default function LandmarkCard({
  detail,
  loading,
  error,
  in3D,
  orbiting,
  onRetry,
  onClose,
  onView3D,
  onExit3D,
  onResumeOrbit,
  stamp = null,
  graphicsTier = 'high',
  night = false,
}: Props) {
  const { t, i18n } = useTranslation('landmarks');
  const { t: tPassport } = useTranslation('passport');
  const { t: tMap } = useTranslation('mapui');
  const { ref: panelRef, style: dragStyle, handleProps: dragHandle } =
    useDraggablePanel<HTMLElement>('pawpaths_place_card_offset');
  const { lessonMotion } = useGamePrefs();

  const motion = lessonMotion || !reducedMotion();
  const ambient = graphicsTier !== 'low';

  const [activeTab, setActiveTab] = useState<'story' | 'credits'>('story');
  const [expandedIn3D, setExpandedIn3D] = useState(false);

  // Interactive toy states
  const [lens, setLens] = useState<LensMood>('day');
  const [windKey, setWindKey] = useState(0);
  const [stampSlamKey, setStampSlamKey] = useState(0);
  const [compassSpinKey, setCompassSpinKey] = useState(0);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [bursts, setBursts] = useState<Array<{ id: number; x: number; y: number; glyph: string }>>([]);

  // Bite-sized story pagination & Mai reaction states
  const [pageIdx, setPageIdx] = useState(0);
  const [seenPages, setSeenPages] = useState<Set<number>>(() => new Set([0]));
  const [maiJump, setMaiJump] = useState(0);

  useEffect(() => {
    if (in3D) setExpandedIn3D(false);
  }, [in3D]);

  useEffect(() => {
    setActiveTab('story');
    setLens('day');
    setPageIdx(0);
    setSeenPages(new Set([0]));
    setStampSlamKey(0);
    setCopiedCoords(false);
  }, [detail?.id]);

  const lang = i18n.language;
  const cardStamp = detail && stamp?.landmarkId === detail.id ? stamp : null;

  const name = detail ? localized(lang, detail.nameVi, detail.nameEn) : t('card.loading');
  const country = detail ? localized(lang, detail.countryNameVi, detail.countryNameEn) : '';
  const category = detail
    ? lang.startsWith('vi') && detail.categoryVi
      ? detail.categoryVi
      : detail.categoryEn
    : null;
  const wantsVi = lang.startsWith('vi');
  const description = detail ? (wantsVi && detail.descriptionVi ? detail.descriptionVi : detail.descriptionEn) : null;
  const englishFallback = !!detail && wantsVi && !detail.descriptionVi && !!detail.descriptionEn;
  const wikiUrl = detail ? (wantsVi && detail.wikipediaVi ? detail.wikipediaVi : detail.wikipediaEn) : null;

  // Compact coordinates (2 decimals) so they never truncate with "..." inside the pill; full precision copied!
  const coordsShort = detail
    ? `${Math.abs(detail.latitude).toFixed(2)}°${detail.latitude >= 0 ? 'N' : 'S'} · ${Math.abs(detail.longitude).toFixed(2)}°${detail.longitude >= 0 ? 'E' : 'W'}`
    : '';
  const coordsFull = detail
    ? `${Math.abs(detail.latitude).toFixed(3)}°${detail.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(detail.longitude).toFixed(3)}°${detail.longitude >= 0 ? 'E' : 'W'}`
    : '';

  const storyPages = useMemo(() => paginateDescription(description), [description]);
  const totalPages = storyPages.length;
  const safePageIdx = totalPages > 0 ? pageIdx % totalPages : 0;
  const activeStoryText = storyPages[safePageIdx] ?? t('card.noDescription');
  const allRead = totalPages > 1 && seenPages.size >= totalPages;

  const maiMood: MaiExpression = allRead && safePageIdx === totalPages - 1
    ? 'cozy'
    : MAI_MOODS[safePageIdx % MAI_MOODS.length];

  const stampYear = cardStamp?.stampedAt ? new Date(cardStamp.stampedAt).getFullYear() : new Date().getFullYear();
  const stampedDateText = cardStamp?.stampedAt
    ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(cardStamp.stampedAt)
      )
    : '';

  // ── Toy Handlers ───────────────────────────────────────────────────────────
  const handleWindCrown = () => {
    playUiSound('switch', 0.45);
    setWindKey((k) => k + 1);
  };

  const handleCycleLens = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    playUiSound('switch', 0.4);
    const next = LENS_ORDER[(LENS_ORDER.indexOf(lens) + 1) % LENS_ORDER.length];
    setLens(next);
  };

  const handlePhotoTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!motion) return;
    // Ignore taps originating from buttons inside the dome
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const id = Date.now() + Math.random();
    const glyph = PHOTO_GLYPHS[Math.floor(Math.random() * PHOTO_GLYPHS.length)];
    playSfx('pop', 0.36);
    setFlashKey((k) => k + 1);
    setBursts((prev) => [...prev.slice(-3), { id, x, y, glyph }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 760);
  };

  const handleSlamStamp = () => {
    playSfx('stamp', 0.45);
    setStampSlamKey((k) => k + 1);
  };

  const handleCompassSpin = () => {
    playSfx('select', 0.38);
    setCompassSpinKey((k) => k + 1);
    if (coordsFull && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(coordsFull).catch(() => undefined);
    }
    setCopiedCoords(true);
    window.setTimeout(() => setCopiedCoords(false), 1400);
  };

  const goStoryPage = (nextIdx: number) => {
    setMaiJump((k) => k + 1);
    if (totalPages <= 1) {
      playSfx('talk', 0.35);
      return;
    }
    const wrapped = (nextIdx + totalPages) % totalPages;
    const nextSeen = new Set(seenPages);
    nextSeen.add(wrapped);
    const justCompleted = nextSeen.size >= totalPages && seenPages.size < totalPages;
    setPageIdx(wrapped);
    setSeenPages(nextSeen);
    if (justCompleted) {
      playSfx('stamp', 0.4);
      playSfx('reward', 0.32);
    } else {
      playSfx('pageTurn', 0.36);
    }
  };

  const handleArchMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!motion || !ambient) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--rx', `${((0.5 - py) * 8).toFixed(1)}deg`);
    e.currentTarget.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(1)}deg`);
    e.currentTarget.style.setProperty('--gx', `${Math.round(px * 100)}%`);
    e.currentTarget.style.setProperty('--gy', `${Math.round(py * 100)}%`);
  };

  const handleArchLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--gx');
    e.currentTarget.style.removeProperty('--gy');
  };

  const rootClasses = [
    'lm-root pointer-events-auto fixed inset-x-2 bottom-2 z-[65] sm:inset-x-auto sm:bottom-auto sm:left-6 sm:w-[348px]',
    in3D && !expandedIn3D ? 'sm:top-[248px]' : 'sm:top-[224px]',
    motion ? 'lm-motion lesson-motion' : '',
    night ? 'lm-night' : '',
    ambient ? '' : 'lm-calm',
  ].join(' ');

  // ── COLLAPSIBLE 3D MINI-DOCK ───────────────────────────────────────────────
  if (in3D && !expandedIn3D && detail) {
    return (
      <div className={rootClasses}>
        <aside
          ref={panelRef}
          style={dragStyle}
          aria-label={t('card.aria', { name })}
          className="lm-dock-enter lm-mini-dock font-sans"
        >
          <div
            {...dragHandle}
            title={tMap('panelDrag.moveHint')}
            className="flex min-w-0 flex-1 cursor-grab touch-none select-none items-center gap-2.5 active:cursor-grabbing"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#fde047] bg-[#132240] shadow-inner">
              <Gyroscope3DEmblem active />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-extrabold uppercase leading-snug tracking-wide text-[#fff8dc]">
                {name}
              </h2>
              <p role="status" className="flex items-center gap-1.5 text-xs font-bold leading-none text-emerald-300">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${orbiting ? 'lm-orbit-dot bg-emerald-400' : 'bg-amber-300'}`}
                />
                <span className="truncate">
                  {orbiting ? t('card.orbitingShort') : `${detail.countryIso2} · ${country}`}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!orbiting && (
              <button
                type="button"
                onClick={() => {
                  playUiSound('switch');
                  onResumeOrbit();
                }}
                aria-label={t('card.orbit')}
                title={t('card.orbit')}
                className="lm-cta-brass !min-h-[38px] !rounded-full !px-2.5"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playSfx('bookOpen', 0.35);
                setExpandedIn3D(true);
              }}
              aria-label={t('card.expandCard')}
              title={t('card.expandCard')}
              className="lm-cta-brass !min-h-[38px] !rounded-full !px-2.5 font-display text-xs font-extrabold"
            >
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx('popupClose', 0.35);
                onExit3D();
              }}
              aria-label={t('card.exit3d')}
              title={t('card.exit3d')}
              className="lm-cta-crimson !min-h-[38px] !rounded-full !px-3 font-display text-xs font-extrabold uppercase"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>3D</span>
            </button>
          </div>
        </aside>
      </div>
    );
  }

  // ── FULL ARCHED CLOCKWORK DOME STEREOSCOPE (SCROLL-FREE!) ──────────────────
  return (
    <div className={rootClasses}>
      <div className="lm-dome-enter pt-4">
        <aside
          ref={panelRef}
          style={dragStyle}
          aria-label={t('card.aria', { name })}
          className="lm-dome-shell flex max-h-[78dvh] flex-col font-sans sm:max-h-[calc(100dvh-236px)]"
        >
          {/* Arched Mahogany & Riveted Brass Cabinet Backdrop */}
          <DomeCabinetFrame />

          {/* Interactive Wind-Up Clockwork Crown Gear at the Arch Apex */}
          <button
            type="button"
            onClick={handleWindCrown}
            aria-label={t('card.windGearHint')}
            title={t('card.windGearHint')}
            className="lm-crown-mount border-0 bg-transparent p-0"
          >
            <ClockworkCrownGear spinning={in3D} windKey={windKey} />
            {windKey > 0 && (
              <span
                key={`wg-${windKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-30"
              >
                {GOLD_SPARKS.slice(0, 4).map((v, i) => (
                  <span
                    key={i}
                    className="lm-splash-dot"
                    style={{ '--dx': v.dx, '--dy': v.dy, background: '#fde047' } as CSSProperties}
                  />
                ))}
              </span>
            )}
          </button>

          {/* Drag & Close Studs welded directly ON the curved mahogany arch rim! */}
          <button
            type="button"
            {...dragHandle}
            aria-label={tMap('panelDrag.move')}
            title={tMap('panelDrag.moveHint')}
            className="lm-stud-btn absolute left-[34px] top-[30px] z-30 cursor-grab touch-none active:cursor-grabbing"
          >
            <DomeDragStud />
          </button>

          <button
            type="button"
            aria-label={t('card.close')}
            title={t('card.close')}
            onClick={() => {
              playSfx('popupClose', 0.38);
              onClose();
            }}
            className="lm-stud-btn absolute right-[34px] top-[30px] z-30 cursor-pointer"
          >
            <DomeCloseStud />
          </button>

          {/* ── Scroll-Free Recessed Parchment Body ── */}
          <div className="scroll-slim relative z-[1] flex flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden">
            {/* 1. Interactive Arched Brass Stereoscope Monument Viewport */}
            <div className="lm-arch-stage">
              <div
                onClick={handlePhotoTap}
                onPointerMove={handleArchMove}
                onPointerLeave={handleArchLeave}
                title={t('card.photoTapHint')}
                className="lm-arch-viewport cursor-pointer"
              >
                <div
                  className={`h-full w-full transition-[filter] duration-300 ${
                    lens === 'sunset'
                      ? 'lm-lens-sunset'
                      : lens === 'mystic'
                        ? 'lm-lens-mystic'
                        : ''
                  }`}
                >
                  {loading && !detail ? (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <FallbackMonumentArt />
                      <span
                        role="status"
                        className="absolute bottom-3 rounded-full bg-[#1a1008]/85 px-3 py-1 text-xs font-extrabold text-amber-100"
                      >
                        {t('card.loading')}
                      </span>
                    </div>
                  ) : detail?.imageUrl ? (
                    <img
                      src={detail.imageUrl}
                      alt={name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FallbackMonumentArt />
                  )}
                </div>

                {/* Warm Sunset / Starlit Mystic Atmospheric Veil */}
                {lens === 'sunset' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[9] bg-gradient-to-t from-orange-600/30 via-amber-400/15 to-rose-400/20"
                  />
                )}
                {lens === 'mystic' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[9] bg-gradient-to-b from-indigo-950/45 via-purple-900/20 to-indigo-950/35"
                  />
                )}

                {/* Floating Sun-Motes / Starlight Fireflies */}
                <svg
                  viewBox="0 0 360 186"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                  aria-hidden="true"
                >
                  <circle cx="96" cy="64" r="2.2" fill="#fef08a" className="lm-mote" />
                  <circle cx="248" cy="52" r="2.5" fill="#fef9c3" className="lm-mote" style={{ animationDelay: '0.9s' }} />
                  <circle cx="176" cy="44" r="2" fill="#fde047" className="lm-mote" style={{ animationDelay: '1.6s' }} />
                  {lens === 'mystic' && (
                    <>
                      <circle cx="132" cy="86" r="2.6" fill="#67e8f9" className="lm-mote" style={{ animationDelay: '0.4s' }} />
                      <circle cx="218" cy="78" r="2.4" fill="#c4b5fd" className="lm-mote" style={{ animationDelay: '1.2s' }} />
                    </>
                  )}
                </svg>

                {/* Optical Shutter Flash on Monument Tap */}
                {flashKey > 0 && <div key={flashKey} aria-hidden="true" className="lm-shutter-flash" />}

                {/* Tap Sparkle Bursts */}
                {bursts.map((b) => (
                  <span
                    key={b.id}
                    aria-hidden="true"
                    className="pointer-events-none absolute z-30"
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  >
                    {GOLD_SPARKS.map((v, i) => (
                      <span
                        key={i}
                        className="lm-splash-dot"
                        style={{ '--dx': v.dx, '--dy': v.dy, background: '#fde047' } as CSSProperties}
                      />
                    ))}
                    <span className="lm-burst-glyph">{b.glyph}</span>
                  </span>
                ))}

                {/* Curved Optical Glass Glare */}
                <div aria-hidden="true" className="lm-arch-glare" />

                {/* 3-Mood Brass Lighting Lens Button nestled under the Crown Arch */}
                {detail && (
                  <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2">
                    <button
                      type="button"
                      onClick={handleCycleLens}
                      aria-label={t('card.lensLabel')}
                      title={t('card.lensLabel')}
                      className="lm-lens-btn"
                    >
                      {lens === 'day' && <Sun className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />}
                      {lens === 'sunset' && <Sunset className="h-3.5 w-3.5 shrink-0 text-orange-800" aria-hidden="true" />}
                      {lens === 'mystic' && <Moon className="h-3.5 w-3.5 shrink-0 text-indigo-900" aria-hidden="true" />}
                      <span>{t(`card.lens.${lens}`)}</span>
                    </button>
                  </div>
                )}

                {/* Deep bottom scrim for crisp monument title legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[13] h-24 bg-gradient-to-t from-[#160a03]/95 via-[#160a03]/55 to-transparent"
                />

                {/* New Passport Stamp Gold Celebration Ribbon */}
                {cardStamp?.isNew && (
                  <div className="pointer-events-none absolute inset-x-4 top-12 z-20 flex justify-center">
                    <span className="lm-discovery-ribbon lm-ribbon-unfurl font-display text-xs font-extrabold uppercase tracking-wide">
                      <span aria-hidden="true">★</span>
                      <span>{tPassport('card.newStamp')}</span>
                      <span>{tPassport('card.xp', { xp: cardStamp.xpAwarded })}</span>
                      <span aria-hidden="true">★</span>
                    </span>
                  </div>
                )}

                {/* Bottom Arch Nameplate + Country Crest + Clickable Re-Slam Passport Stamp */}
                {detail && (
                  <div className="absolute inset-x-3 bottom-2 z-20 flex items-end justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="mb-1 inline-flex max-w-full items-center gap-1 rounded-full border border-[#5c2a04] bg-[#fde047] px-2 py-0.5 text-xs font-extrabold uppercase leading-snug text-[#3b1903] shadow">
                        <span className="rounded bg-[#5c2a04] px-1 text-xs font-black text-amber-200">
                          {detail.countryIso2}
                        </span>
                        <span className="truncate">
                          {country}
                          {category ? ` · ${category}` : ''}
                        </span>
                      </span>
                      <h2
                        {...dragHandle}
                        title={tMap('panelDrag.moveHint')}
                        className="cursor-grab touch-none select-none truncate font-display text-lg font-extrabold uppercase leading-snug tracking-wide text-[#fff8dc] drop-shadow active:cursor-grabbing"
                      >
                        {name}
                      </h2>
                    </div>

                    {cardStamp && (
                      <PassportInkStamp
                        key={`${detail.id}-${cardStamp.isNew ? 'new' : 'old'}`}
                        iso2={detail.countryIso2}
                        year={stampYear}
                        isNew={cardStamp.isNew}
                        xpLabel={cardStamp.isNew ? tPassport('card.xp', { xp: cardStamp.xpAwarded }) : undefined}
                        slamKey={stampSlamKey}
                        onClick={handleSlamStamp}
                        tapHint={t('card.stampTapHint')}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Error State */}
            {error && !detail && (
              <div role="alert" className="lm-note-card flex flex-col items-center gap-2.5 py-5 text-center">
                <p className="text-sm font-extrabold text-[#b91c1c]">{t('card.error')}</p>
                <button
                  type="button"
                  onClick={() => {
                    playUiSound('click');
                    onRetry();
                  }}
                  className="lm-cta-brass font-display text-xs font-extrabold uppercase tracking-wider"
                >
                  {t('retry', { ns: 'common' })}
                </button>
              </div>
            )}

            {detail && (
              <>
                {/* 2. Interactive Spinning Compass Coordinates + Stamp Date Strip */}
                <div className={`grid gap-1.5 ${stampedDateText ? 'grid-cols-[1.28fr_0.92fr]' : 'grid-cols-1'}`}>
                  <button
                    type="button"
                    onClick={handleCompassSpin}
                    aria-label={t('card.compassTapHint')}
                    title={t('card.compassTapHint')}
                    className="lm-stat-pill min-w-0 cursor-pointer text-left transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <LiveCompassMedallion spinKey={compassSpinKey} />
                    <span className="truncate font-mono text-xs font-extrabold tabular-nums">
                      {copiedCoords ? `✓ ${t('card.coordsCopied')}` : coordsShort}
                    </span>
                  </button>

                  {stampedDateText && (
                    <div
                      className="lm-stat-pill justify-center text-center text-xs font-extrabold leading-tight"
                      title={tPassport('card.stampedOn', { date: stampedDateText })}
                    >
                      <span aria-hidden="true" className="text-emerald-600 dark:text-emerald-400">
                        ✓
                      </span>
                      <span className="truncate">{stampedDateText}</span>
                    </div>
                  )}
                </div>

                {/* 3. Scroll-Free 2-Tab Brass Ledger */}
                <div role="tablist" className="lm-tabs">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'story'}
                    onClick={() => {
                      if (activeTab !== 'story') {
                        playSfx('pageTurn', 0.34);
                        setActiveTab('story');
                      }
                    }}
                    className="lm-tab font-display uppercase tracking-wide"
                  >
                    <span className="truncate">{t('card.storyTab')}</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'credits'}
                    onClick={() => {
                      if (activeTab !== 'credits') {
                        playSfx('pageTurn', 0.34);
                        setActiveTab('credits');
                      }
                    }}
                    className="lm-tab font-display uppercase tracking-wide"
                  >
                    <span className="truncate">{t('card.creditsTab')}</span>
                  </button>
                </div>

                {/* Tab 1: Bite-Sized Paginated Mai Story Note (NEVER overflows!) */}
                {activeTab === 'story' && (
                  <section className="lm-note-card lm-tab-fade flex items-start gap-2.5">
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => goStoryPage(safePageIdx + 1)}
                        aria-label={t('card.maiTapHint')}
                        title={t('card.maiTapHint')}
                        className="lm-mai-locket lm-mai-bob"
                      >
                        <img
                          key={`${maiMood}-${maiJump}`}
                          src={MAI_CHIBI[maiMood]}
                          alt=""
                          aria-hidden="true"
                          className={`h-13 w-13 scale-110 object-contain ${maiJump > 0 ? 'lm-mai-hop' : ''}`}
                        />
                      </button>

                      {maiJump > 0 && (
                        <span
                          key={maiJump}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 z-20"
                        >
                          {GOLD_SPARKS.slice(0, 5).map((v, idx) => (
                            <span
                              key={idx}
                              className="lm-splash-dot"
                              style={{ '--dx': v.dx, '--dy': v.dy, background: '#facc15' } as CSSProperties}
                            />
                          ))}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <p
                          className="font-display text-xs font-extrabold uppercase leading-snug tracking-wider"
                          style={{ color: 'var(--lm-accent)' }}
                        >
                          {t('card.funFact')}
                        </p>
                        {totalPages > 1 && (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold" style={{ color: 'var(--lm-ink-muted)' }}>
                            {allRead && <WaxStorySeal />}
                            <span className="tabular-nums">
                              {safePageIdx + 1}/{totalPages}
                            </span>
                          </span>
                        )}
                      </div>

                      {englishFallback && (
                        <p className="text-xs font-bold" style={{ color: 'var(--lm-accent)' }} lang={lang}>
                          {t('card.englishOnly')}
                        </p>
                      )}

                      <p
                        key={`${detail.id}-${safePageIdx}`}
                        className="lm-tab-fade text-sm font-semibold leading-relaxed"
                        style={{ color: 'var(--lm-ink)' }}
                        lang={englishFallback ? 'en' : lang}
                      >
                        {activeStoryText}
                      </p>

                      {totalPages > 1 && (
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <div className="flex items-center gap-1" role="tablist" aria-label={t('card.funFact')}>
                            {storyPages.map((_, idx) => {
                              const isActive = idx === safePageIdx;
                              const isSeen = seenPages.has(idx);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  role="tab"
                                  aria-selected={isActive}
                                  aria-label={`${idx + 1}/${totalPages}`}
                                  onClick={() => goStoryPage(idx)}
                                  className="flex h-6 cursor-pointer items-center justify-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                >
                                  <span
                                    className={`block h-2 rounded-full transition-all ${
                                      isActive ? 'w-5' : isSeen ? 'w-2 opacity-65' : 'w-2 bg-amber-900/25'
                                    }`}
                                    style={isActive || isSeen ? { backgroundColor: 'var(--lm-accent)' } : undefined}
                                  />
                                </button>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => goStoryPage(safePageIdx + 1)}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-xs font-extrabold transition hover:bg-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                            style={{ color: 'var(--lm-accent)' }}
                          >
                            <span>{t('card.nextPage')}</span>
                            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* Tab 2: Wikipedia Link + Photo & Text Attributions */}
                {activeTab === 'credits' && (
                  <section className="lm-note-card lm-tab-fade space-y-2 text-xs">
                    {wikiUrl && (
                      <a
                        href={wikiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg font-extrabold underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        style={{ color: 'var(--lm-accent)' }}
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('card.readMore')}</span>
                      </a>
                    )}

                    {detail.imageLicense && (
                      <p className="leading-snug" style={{ color: 'var(--lm-ink-muted)' }}>
                        <a
                          href={detail.imagePageUrl ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-2 hover:underline"
                        >
                          {detail.imageArtist
                            ? t('card.photoCredit', { artist: detail.imageArtist, license: detail.imageLicense })
                            : t('card.photoCreditNoArtist', { license: detail.imageLicense })}
                        </a>
                      </p>
                    )}

                    <p className="leading-snug" style={{ color: 'var(--lm-ink-muted)' }}>
                      {t('card.textCredit')}
                    </p>
                  </section>
                )}
              </>
            )}
          </div>

          {/* ── Pinned Brass & Emerald 3D Gyroscope Footer ── */}
          {detail && (
            <footer className="relative z-[1] mt-2 border-t border-amber-700/35 pt-2">
              {in3D ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('popupClose', 0.36);
                      onExit3D();
                    }}
                    className="lm-cta-crimson flex-1 font-display text-xs font-extrabold uppercase tracking-wider"
                  >
                    <Gyroscope3DEmblem active />
                    <span>{t('card.exit3d')}</span>
                  </button>

                  {!orbiting && (
                    <button
                      type="button"
                      onClick={() => {
                        playUiSound('switch');
                        onResumeOrbit();
                      }}
                      aria-label={t('card.orbit')}
                      title={t('card.orbit')}
                      className="lm-cta-brass"
                    >
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      playSfx('bookClose', 0.35);
                      setExpandedIn3D(false);
                    }}
                    aria-label={t('card.collapseToDock')}
                    title={t('card.collapseToDock')}
                    className="lm-cta-brass font-display text-xs font-extrabold"
                  >
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('card.collapseToDock')}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playSfx('whoosh', 0.4);
                    onView3D();
                  }}
                  className="lm-cta-emerald w-full font-display text-sm font-extrabold uppercase leading-snug tracking-wider"
                >
                  <Gyroscope3DEmblem active={false} />
                  <span>{t('card.view3d')}</span>
                </button>
              )}

              {in3D && orbiting && (
                <p
                  role="status"
                  className="mt-1 text-center text-xs font-bold leading-snug"
                  style={{ color: 'var(--lm-ink-muted)' }}
                >
                  {t('card.orbiting')}
                </p>
              )}
            </footer>
          )}
        </aside>
      </div>
    </div>
  );
}
