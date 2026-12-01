import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Flashlight, RotateCw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import type { GraphicsTier } from '../../hooks/useWeather';
import { localized } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { MAI_CHIBI } from './skin/uiSkin';
import type { MaiExpression } from './skin/uiSkin';
import {
  FallbackWonderArt,
  FieldTomeEmblem,
  ReliquaryCabinetFrame,
  ReliquaryCloseStud,
  ReliquaryDragStud,
  Wonder3DGimbal,
  WonderCrystalEmblem,
  WonderWaxSeal,
} from './wonder/WonderRelicArt';
import './wonder/wonderReliquary.css';

type Props = {
  wonder: Wonder;
  /** XP just earned by discovering it (shows the celebration banner). */
  justFoundXp: number | null;
  in3D: boolean;
  orbiting: boolean;
  onClose: () => void;
  onView3D: () => void;
  onExit3D: () => void;
  onResumeOrbit: () => void;
  /** Opens the lesson about this kind of place, when there is one. */
  onLearn?: () => void;
  /** Player's graphics quality tier; `'low'` pauses continuous ambient loops. */
  graphicsTier?: GraphicsTier;
  /** Midnight-velvet starry atlas theme when the dark weather map style is active. */
  night?: boolean;
};

const MAI_MOODS: readonly MaiExpression[] = ['starry', 'amazed', 'cheer', 'smile', 'cozy'];
const NATURAL_GLYPHS = ['💎', '✨', '🌿', '⭐'] as const;
const ANCIENT_GLYPHS = ['🏺', '✨', '🌟', '🔮'] as const;

const CRYSTAL_SPARKS: ReadonlyArray<{ dx: string; dy: string }> = [
  { dx: '-24px', dy: '-18px' },
  { dx: '24px', dy: '-16px' },
  { dx: '-28px', dy: '4px' },
  { dx: '28px', dy: '6px' },
  { dx: '-14px', dy: '22px' },
  { dx: '16px', dy: '20px' },
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Splits longer wonder descriptions into crisp 1–2 sentence bite-sized pages. */
function paginateFact(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 155) return [clean];
  const sentences = clean.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const pages: string[] = [];
  let current = '';
  for (const s of sentences) {
    if (!current) current = s;
    else if ((current + ' ' + s).length <= 160) current += ' ' + s;
    else {
      pages.push(current);
      current = s;
    }
  }
  if (current) pages.push(current);
  return pages.length > 0 ? pages : [clean];
}

/**
 * WonderCard — Enchanted Brass & Crystal Wonder Reliquary + Collapsible 3D Mini-Dock.
 *
 * Adapts to `NATURAL` (bioluminescent emerald crystals) and `ANCIENT` (celestial sapphire stars),
 * featuring a clickable chargeable Wonder Crystal, an interactive Explorer's Lantern Spotlight
 * for inspecting dark caves/ruins, bite-sized Mai journal pagination, a Solved Riddle tab with
 * slamming wax seal, a floating Golden Field Tome lesson CTA, and a Collapsible 3D Mini-Dock!
 */
export default function WonderCard({
  wonder,
  justFoundXp,
  in3D,
  orbiting,
  onClose,
  onView3D,
  onExit3D,
  onResumeOrbit,
  onLearn,
  graphicsTier = 'high',
  night = false,
}: Props) {
  const { t: tLearn } = useTranslation('learn');
  const { t, i18n } = useTranslation('wonders');
  const { t: tMap } = useTranslation('mapui');
  const { ref: panelRef, style: dragStyle, handleProps: dragHandle } =
    useDraggablePanel<HTMLElement>('pawpaths_place_card_offset');
  const { lessonMotion } = useGamePrefs();

  const motion = lessonMotion || !reducedMotion();
  const ambient = graphicsTier !== 'low';

  const [activeTab, setActiveTab] = useState<'discovery' | 'riddle' | 'info'>('discovery');
  const [expandedIn3D, setExpandedIn3D] = useState(false);

  // Interactive reliquary toy states
  const [lanternOn, setLanternOn] = useState(false);
  const [gemChargeKey, setGemChargeKey] = useState(0);
  const [bursts, setBursts] = useState<Array<{ id: number; x: number; y: number; glyph: string }>>([]);
  const [pageIdx, setPageIdx] = useState(0);
  const [seenPages, setSeenPages] = useState<Set<number>>(() => new Set([0]));
  const [maiJump, setMaiJump] = useState(0);

  useEffect(() => {
    if (in3D) setExpandedIn3D(false);
  }, [in3D]);

  useEffect(() => {
    setActiveTab('discovery');
    setLanternOn(false);
    setPageIdx(0);
    setSeenPages(new Set([0]));
  }, [wonder.code]);

  const lang = i18n.language;
  const name = localized(lang, wonder.nameVi, wonder.nameEn);
  const fact = localized(lang, wonder.factVi, wonder.factEn);
  const riddle = localized(lang, wonder.riddleVi, wonder.riddleEn);
  const coords = `${Math.abs(wonder.latitude).toFixed(2)}°${wonder.latitude >= 0 ? 'N' : 'S'} · ${Math.abs(wonder.longitude).toFixed(2)}°${wonder.longitude >= 0 ? 'E' : 'W'}`;
  const foundDate = wonder.foundAt
    ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(wonder.foundAt)
      )
    : null;

  const pages = useMemo(() => paginateFact(fact), [fact]);
  const totalPages = pages.length;
  const safePageIdx = totalPages > 0 ? pageIdx % totalPages : 0;
  const allRead = totalPages > 1 && seenPages.size >= totalPages;
  const maiMood: MaiExpression =
    allRead && safePageIdx === totalPages - 1 ? 'cozy' : MAI_MOODS[safePageIdx % MAI_MOODS.length];

  const isNatural = wonder.kind === 'NATURAL';
  const sparkColor = isNatural ? '#34d399' : '#60a5fa';
  const tapGlyphs = isNatural ? NATURAL_GLYPHS : ANCIENT_GLYPHS;

  const handleChargeCrystal = () => {
    playSfx('pop', 0.4);
    setGemChargeKey((k) => k + 1);
  };

  const handleViewportMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--gx', `${Math.round(px * 100)}%`);
    e.currentTarget.style.setProperty('--gy', `${Math.round(py * 100)}%`);
    if (motion && ambient && !lanternOn) {
      e.currentTarget.style.setProperty('--rx', `${((0.5 - py) * 8).toFixed(1)}deg`);
      e.currentTarget.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(1)}deg`);
    }
  };

  const handleViewportLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
    if (!lanternOn) {
      e.currentTarget.style.removeProperty('--gx');
      e.currentTarget.style.removeProperty('--gy');
    }
  };

  const handleViewportTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!motion) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const id = Date.now() + Math.random();
    const glyph = tapGlyphs[Math.floor(Math.random() * tapGlyphs.length)];
    playSfx('pop', 0.36);
    setBursts((prev) => [...prev.slice(-3), { id, x, y, glyph }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 760);
  };

  const goPage = (nextIdx: number) => {
    setMaiJump((k) => k + 1);
    if (totalPages <= 1) {
      playSfx('talk', 0.35);
      return;
    }
    const wrapped = (nextIdx + totalPages) % totalPages;
    const nextSeen = new Set(seenPages);
    nextSeen.add(wrapped);
    const justDone = nextSeen.size >= totalPages && seenPages.size < totalPages;
    setPageIdx(wrapped);
    setSeenPages(nextSeen);
    if (justDone) {
      playSfx('stamp', 0.4);
      playSfx('reward', 0.32);
    } else {
      playSfx('pageTurn', 0.36);
    }
  };

  const rootClasses = [
    'wd-root pointer-events-auto fixed inset-x-2 bottom-2 z-[65] sm:inset-x-auto sm:bottom-auto sm:left-6 sm:w-[350px]',
    in3D && !expandedIn3D ? 'sm:top-[248px]' : 'sm:top-[228px]',
    motion ? 'wd-motion lesson-motion' : '',
    night ? 'wd-night' : '',
    ambient ? '' : 'wd-calm',
  ].join(' ');

  // ── COLLAPSIBLE BRASS & CRYSTAL 3D MINI-DOCK ───────────────────────────────
  if (in3D && !expandedIn3D) {
    return (
      <div data-kind={wonder.kind} className={rootClasses}>
        <aside
          ref={panelRef}
          style={dragStyle}
          aria-label={t('card.aria', { name })}
          className="wd-dock-enter wd-mini-dock font-sans"
        >
          <div
            {...dragHandle}
            title={tMap('panelDrag.moveHint')}
            className="flex min-w-0 flex-1 cursor-grab touch-none select-none items-center gap-2.5 active:cursor-grabbing"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#fde047] bg-[#101a30] shadow-inner">
              <Wonder3DGimbal active kind={wonder.kind} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-extrabold uppercase leading-snug tracking-wide text-[#fff8dc]">
                {name}
              </h2>
              <p role="status" className="flex items-center gap-1.5 text-xs font-bold leading-none text-emerald-300">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${orbiting ? 'wd-orbit-dot bg-emerald-400' : 'bg-amber-300'}`}
                />
                <span className="truncate">
                  {orbiting ? t('card.orbitingShort') : t(`kind.${wonder.kind}`)}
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
                className="wd-cta-gold !min-h-[38px] !rounded-full !px-2.5"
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
              className="wd-cta-gold !min-h-[38px] !rounded-full !px-2.5"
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
              className="wd-cta-crimson !min-h-[38px] !rounded-full !px-3 font-display text-xs font-extrabold uppercase"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>3D</span>
            </button>
          </div>
        </aside>
      </div>
    );
  }

  // ── FULL ENCHANTED WONDER RELIQUARY ────────────────────────────────────────
  return (
    <div data-kind={wonder.kind} className={rootClasses}>
      <div className="wd-relic-enter">
        <aside
          ref={panelRef}
          style={dragStyle}
          aria-label={t('card.aria', { name })}
          className="wd-shell flex max-h-[78dvh] flex-col font-sans sm:max-h-[calc(100dvh-244px)]"
        >
          {/* Chamfered Octagonal Mahogany & Crystal Reliquary Backdrop */}
          <ReliquaryCabinetFrame />

          {/* ── 1. Top Brass Nameplate & Embedded Mechanical Studs ── */}
          <header className="relative z-[2] mb-2.5 flex items-center justify-between gap-2">
            <div className="wd-nameplate">
              <div className="relative">
                <button
                  type="button"
                  onClick={handleChargeCrystal}
                  aria-label={t('card.crystalHint')}
                  title={t('card.crystalHint')}
                  className="wd-gem-btn border-0 bg-transparent p-0"
                >
                  <WonderCrystalEmblem kind={wonder.kind} chargeKey={gemChargeKey} />
                </button>
                {gemChargeKey > 0 && (
                  <span
                    key={gemChargeKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30"
                  >
                    {CRYSTAL_SPARKS.slice(0, 4).map((v, i) => (
                      <span
                        key={i}
                        className="wd-splash-dot"
                        style={{ '--dx': v.dx, '--dy': v.dy, background: sparkColor } as CSSProperties}
                      />
                    ))}
                  </span>
                )}
              </div>

              <h2
                {...dragHandle}
                title={tMap('panelDrag.moveHint')}
                className="cursor-grab touch-none select-none truncate font-display text-sm font-extrabold uppercase leading-snug tracking-wider active:cursor-grabbing"
              >
                {name}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                {...dragHandle}
                aria-label={tMap('panelDrag.move')}
                title={tMap('panelDrag.moveHint')}
                className="wd-stud-btn cursor-grab touch-none active:cursor-grabbing"
              >
                <ReliquaryDragStud />
              </button>
              <button
                type="button"
                aria-label={t('card.close')}
                title={t('card.close')}
                onClick={() => {
                  playSfx('popupClose', 0.38);
                  onClose();
                }}
                className="wd-stud-btn cursor-pointer"
              >
                <ReliquaryCloseStud />
              </button>
            </div>
          </header>

          {/* ── 2. Scroll-Free Recessed Parchment Field Body ── */}
          <div className="scroll-slim relative z-[1] flex flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden">
            {/* Newly Found Celebration Banner */}
            {justFoundXp !== null && (
              <p role="status" className="wd-found-banner wd-banner-pop font-display text-xs font-extrabold uppercase tracking-wide">
                <span aria-hidden="true">★</span>
                <span>{t('card.found')}</span>
                {justFoundXp > 0 && <span className="whitespace-nowrap">+{justFoundXp} XP</span>}
                <span aria-hidden="true">★</span>
              </p>
            )}

            {/* Interactive Wonder Viewport with Explorer's Lantern Spotlight! */}
            <div className="wd-stage">
              <div
                onClick={handleViewportTap}
                onPointerMove={handleViewportMove}
                onPointerLeave={handleViewportLeave}
                title={t('card.photoTapHint')}
                className="wd-viewport cursor-pointer"
              >
                {wonder.imageUrl ? (
                  <img
                    src={wonder.imageUrl}
                    alt={name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FallbackWonderArt kind={wonder.kind} />
                )}

                {/* Bioluminescent Cave Fireflies / Celestial Stardust */}
                <svg
                  viewBox="0 0 360 162"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                  aria-hidden="true"
                >
                  <circle cx="72" cy="54" r="2.4" fill={sparkColor} className="wd-firefly" />
                  <circle cx="268" cy="44" r="2.2" fill="#fef08a" className="wd-firefly" style={{ animationDelay: '0.8s' }} />
                  <circle cx="192" cy="112" r="2.6" fill={sparkColor} className="wd-firefly" style={{ animationDelay: '1.5s' }} />
                  {lanternOn && (
                    <>
                      <circle cx="128" cy="88" r="3" fill="#fde047" className="wd-firefly" style={{ animationDelay: '0.3s' }} />
                      <circle cx="242" cy="96" r="2.8" fill="#6ee7b7" className="wd-firefly" style={{ animationDelay: '1.1s' }} />
                    </>
                  )}
                </svg>

                {/* Optical Glass Glare OR Explorer's Lantern Spotlight Beam */}
                {lanternOn ? (
                  <div aria-hidden="true" className="wd-lantern-mask" />
                ) : (
                  <div aria-hidden="true" className="wd-glare" />
                )}

                {/* Tap Crystal Sparkle Bursts */}
                {bursts.map((b) => (
                  <span
                    key={b.id}
                    aria-hidden="true"
                    className="pointer-events-none absolute z-30"
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  >
                    {CRYSTAL_SPARKS.map((v, i) => (
                      <span
                        key={i}
                        className="wd-splash-dot"
                        style={{ '--dx': v.dx, '--dy': v.dy, background: sparkColor } as CSSProperties}
                      />
                    ))}
                    <span className="wd-burst-glyph">{b.glyph}</span>
                  </span>
                ))}

                {/* Top-Left Glowing Kind Pill */}
                <div className="pointer-events-none absolute left-2 top-2 z-20">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-white/40 px-2.5 py-0.5 font-display text-xs font-extrabold uppercase leading-snug tracking-wide text-white shadow-md"
                    style={{
                      background: isNatural
                        ? 'linear-gradient(180deg, #059669 0%, #064e3b 100%)'
                        : 'linear-gradient(180deg, #2563eb 0%, #1e3a8a 100%)',
                    }}
                  >
                    <span aria-hidden="true">{isNatural ? '✦' : '★'}</span>
                    <span>{t(`kind.${wonder.kind}`)}</span>
                  </span>
                </div>

                {/* Top-Right Interactive Explorer's Lantern Spotlight Switch! */}
                <div className="absolute right-2 top-2 z-20">
                  <button
                    type="button"
                    aria-pressed={lanternOn}
                    aria-label={t('card.lanternHint')}
                    title={t('card.lanternHint')}
                    onClick={(e) => {
                      e.stopPropagation();
                      playUiSound('switch', 0.42);
                      setLanternOn((v) => !v);
                    }}
                    className="wd-lantern-btn"
                  >
                    <Flashlight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{lanternOn ? t('card.lanternOn') : t('card.lanternOff')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ── 3-Tab Brass Ledger (Discovery · Solved Riddle · Info) ── */}
            <div role="tablist" aria-label={t('card.tabs.label')} className="wd-tabs">
              {(['discovery', 'riddle', 'info'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => {
                    if (activeTab !== tab) {
                      playSfx('pageTurn', 0.34);
                      setActiveTab(tab);
                    }
                  }}
                  className="wd-tab font-display uppercase tracking-wide"
                >
                  <span className="truncate">{t(`card.tabs.${tab}`)}</span>
                </button>
              ))}
            </div>

            {/* Tab 1: Bite-Sized Mai Discovery Journal */}
            {activeTab === 'discovery' && (
              <section className="wd-note-card wd-tab-fade flex items-start gap-2.5">
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => goPage(safePageIdx + 1)}
                    aria-label={t('card.maiTapHint')}
                    title={t('card.maiTapHint')}
                    className="wd-mai-locket wd-mai-bob"
                  >
                    <img
                      key={`${maiMood}-${maiJump}`}
                      src={MAI_CHIBI[maiMood]}
                      alt=""
                      aria-hidden="true"
                      className={`h-13 w-13 scale-110 object-contain ${maiJump > 0 ? 'wd-mai-hop' : ''}`}
                    />
                  </button>
                  {maiJump > 0 && (
                    <span
                      key={maiJump}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 z-20"
                    >
                      {CRYSTAL_SPARKS.slice(0, 5).map((v, idx) => (
                        <span
                          key={idx}
                          className="wd-splash-dot"
                          style={{ '--dx': v.dx, '--dy': v.dy, background: sparkColor } as CSSProperties}
                        />
                      ))}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="font-display text-xs font-extrabold uppercase leading-snug tracking-wider"
                      style={{ color: 'var(--wd-accent)' }}
                    >
                      {t(`kind.${wonder.kind}`)}
                    </span>
                    {totalPages > 1 && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold" style={{ color: 'var(--wd-ink-muted)' }}>
                        {allRead && <WonderWaxSeal kind={wonder.kind} />}
                        <span className="tabular-nums">
                          {safePageIdx + 1}/{totalPages}
                        </span>
                      </span>
                    )}
                  </div>

                  <p
                    key={`${wonder.code}-${safePageIdx}`}
                    className="wd-tab-fade text-sm font-semibold leading-relaxed"
                    style={{ color: 'var(--wd-ink)' }}
                  >
                    {pages[safePageIdx]}
                  </p>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-1" role="tablist">
                        {pages.map((_, idx) => {
                          const active = idx === safePageIdx;
                          const seen = seenPages.has(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              aria-label={`${idx + 1}/${totalPages}`}
                              onClick={() => goPage(idx)}
                              className="flex h-6 cursor-pointer items-center justify-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                            >
                              <span
                                className={`block h-2 rounded-full transition-all ${
                                  active ? 'w-5' : seen ? 'w-2 opacity-65' : 'w-2 bg-amber-900/25'
                                }`}
                                style={active || seen ? { backgroundColor: 'var(--wd-accent)' } : undefined}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => goPage(safePageIdx + 1)}
                        className="inline-flex min-h-[32px] cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-xs font-extrabold transition hover:bg-amber-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        style={{ color: 'var(--wd-accent)' }}
                      >
                        <span>{t('card.nextPage')}</span>
                        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Tab 2: Secret Solved Riddle Scroll */}
            {activeTab === 'riddle' && (
              <section className="wd-note-card wd-tab-fade space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-display text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: 'var(--wd-accent)' }}
                  >
                    {t('book.riddle')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold" style={{ color: 'var(--wd-accent)' }}>
                    <WonderWaxSeal kind={wonder.kind} />
                    <span>{t('card.riddleSolved')}</span>
                  </span>
                </div>
                <p
                  className="text-sm font-semibold italic leading-relaxed"
                  style={{ color: 'var(--wd-ink)' }}
                >
                  “{riddle}”
                </p>
              </section>
            )}

            {/* Tab 3: Coordinates, Discovery Date & Photo Credits */}
            {activeTab === 'info' && (
              <section className="wd-note-card wd-tab-fade space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold" style={{ color: 'var(--wd-ink-muted)' }}>
                    {t('card.coordinates')}
                  </span>
                  <span className="font-mono font-extrabold tabular-nums" style={{ color: 'var(--wd-ink)' }}>
                    {coords}
                  </span>
                </div>

                {foundDate && (
                  <p className="font-bold" style={{ color: 'var(--wd-accent)' }}>
                    ✓ {t('card.foundOn', { date: foundDate })}
                  </p>
                )}

                {wonder.imageLicense && (
                  <p className="pt-1 leading-snug" style={{ color: 'var(--wd-ink-muted)' }}>
                    <a
                      href={wonder.imagePageUrl ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-2 hover:underline"
                    >
                      {wonder.imageArtist
                        ? t('card.photoCredit', { artist: wonder.imageArtist, license: wonder.imageLicense })
                        : t('card.photoCreditNoArtist', { license: wonder.imageLicense })}
                    </a>
                  </p>
                )}
              </section>
            )}
          </div>

          {/* ── 3. Pinned Reliquary Action Footer (3D Gimbal + Golden Lesson Tome) ── */}
          <footer className="relative z-[1] mt-2 space-y-1.5 border-t border-amber-700/35 pt-2">
            {in3D ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('popupClose', 0.36);
                    onExit3D();
                  }}
                  className="wd-cta-crimson flex-1 font-display text-xs font-extrabold uppercase tracking-wider"
                >
                  <Wonder3DGimbal active kind={wonder.kind} />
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
                    className="wd-cta-gold"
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
                  className="wd-cta-gold font-display text-xs font-extrabold"
                >
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('card.collapseToDock')}</span>
                </button>
              </div>
            ) : (
              <div className={`grid gap-1.5 ${onLearn ? 'grid-cols-2' : 'grid-cols-1'}`}>
                <button
                  type="button"
                  onClick={onView3D}
                  className="wd-cta-emerald w-full font-display text-xs font-extrabold uppercase leading-snug tracking-wider"
                >
                  <Wonder3DGimbal active={false} kind={wonder.kind} />
                  <span className="truncate">{t('card.view3d')}</span>
                </button>

                {onLearn && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('bookOpen', 0.38);
                      onLearn();
                    }}
                    className="wd-cta-gold w-full font-display text-xs font-extrabold leading-snug"
                  >
                    <FieldTomeEmblem />
                    <span className="truncate">{tLearn('wonderLink')}</span>
                  </button>
                )}
              </div>
            )}
          </footer>
        </aside>
      </div>
    </div>
  );
}
