import { useEffect, useMemo, useState } from 'react';
import type { PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, ChevronLeft, ChevronRight, Sparkles, Users } from 'lucide-react';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import { useProvinceGeoData } from '../../hooks/useProvinceGeoData';
import type { ProvinceMineral, ProvinceSpecies } from '../../hooks/useProvinceGeoData';
import type { GraphicsTier } from '../../hooks/useWeather';
import { useGamePrefs } from '../../utils/gamePrefs';
import { getProvinceImages, OFFLINE_PROVINCE_IMAGE } from '../../utils/provinceImages';
import { slugToTitle } from '../../utils/provinceName';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { UI_SPRITES } from './skin/uiSkin';
import MaiFieldGuide from './province/MaiFieldGuide';
import {
  BiomeCrestMedallion,
  BrassCloseStud,
  BrassDragKnob,
  ClockworkDrillEmblem,
  FolioCabinetFrame,
  PostmarkOverlay,
  ThermalRadarDial,
  WaxTypeSeal,
} from './province/ProvinceAtlasArt';
import { BIOME_THEMES, resolveProvinceBiome } from './province/provinceBiome';
import ProvinceBiomeDiorama from './province/ProvinceBiomeDiorama';
import StrataPeekDrawer from './province/StrataPeekDrawer';
import './province/provinceAtlas.css';

// ─── ProvinceDetailsPanel ─────────────────────────────────────────────────────

interface ProvinceDetailsPanelProps {
  provinceSlug: string | null;
  /** The real (accented) name; the title-cased slug is used until it loads. */
  provinceName?: string;
  /** Slug of the open country, for a country photo when the province has none. */
  countrySlug?: string | null;
  /** Player's graphics quality tier; `'low'` pauses continuous ambient loops. */
  graphicsTier?: GraphicsTier;
  /** Midnight-velvet atlas theme when the dark weather map style is active. */
  night?: boolean;
  onClose: () => void;
  onLookForward: () => void;
  onPopulationClick?: () => void;
  onClearDensity?: () => void;
  isFetchingDensity?: boolean;
  densityLoaded?: boolean;
}

const CITY_SLUGS = [
  'ha-noi', 'tp-ho-chi-minh', 'hai-phong', 'da-nang', 'can-tho', 'hue', 'dong-nai',
  // City-regions abroad (Southeast Asia, Europe).
  'bangkok', 'jakarta', 'kuala-lumpur', 'metro-manila', 'london', 'berlin', 'hamburg', 'bremen', 'vienna', 'oslo',
  // The rest of Asia (V51): municipalities, metropolitan cities and capital territories.
  'beijing', 'shanghai', 'tianjin', 'chongqing', 'tokyo', 'seoul', 'busan', 'daegu', 'daejeon', 'gwangju', 'incheon',
  'ulsan', 'sejong', 'delhi', 'chandigarh', 'islamabad', 'almaty', 'astana', 'ulaanbaatar',
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * ProvinceDetailsPanel
 *
 * Cartographer's Mahogany & Riveted Brass Field Folio matching PlayerHud's boarding pass,
 * SettingsDropdown's Airship Captain's Control Deck, and StyleSwitcher's 3D Diorama Case:
 *   - Bevelled mahogany & riveted brass cabinet with aged parchment / midnight-atlas mat
 *   - 3D pointer-tracking brass stereoscope housing a custom SVG Living Biome Diorama
 *     (tap for radial splash bursts) + brass flip-lever to taped explorer photos
 *   - Hand-stamped wax province seal & foil-sheen highlight ribbon
 *   - Spinning copper Thermal Radar Dial (Heat Map) & Brass Specimen Tray (Nature)
 *   - Taped ruled-parchment Field Note with brass-locket Mai & slamming discovery wax seal
 *   - Riveted brass Geological Core-Sample Chamber with bespoke SVG strata & sliding depth gauge
 *   - Mechanical emerald-and-brass Clockwork Drill Hatch CTA ("Look inside the Earth")
 */
export default function ProvinceDetailsPanel({
  provinceSlug,
  provinceName: provinceNameProp,
  countrySlug,
  graphicsTier = 'high',
  night = false,
  onClose,
  onLookForward,
  onPopulationClick,
  onClearDensity,
  isFetchingDensity = false,
  densityLoaded = false,
}: ProvinceDetailsPanelProps) {
  // All hooks run before the early return (rules-of-hooks).
  const { t, i18n } = useTranslation('province');
  const { t: tMap } = useTranslation('mapui');
  const { data: geoData, loading } = useProvinceGeoData(provinceSlug);
  const { ref: panelRef, style: dragStyle, handleProps: dragHandle } =
    useDraggablePanel<HTMLElement>('pawpaths_province_panel_offset');
  const { lessonMotion } = useGamePrefs();

  const motion = lessonMotion || !reducedMotion();
  const ambient = graphicsTier !== 'low';

  const [heroMode, setHeroMode] = useState<'diorama' | 'photo'>(ambient ? 'diorama' : 'photo');
  const [activeTab, setActiveTab] = useState<'profile' | 'strata' | 'nature'>('profile');

  useEffect(() => {
    setHeroMode(ambient ? 'diorama' : 'photo');
    setActiveTab('profile');
  }, [provinceSlug, ambient]);

  const population = geoData?.statistics?.[0]?.population ?? null;
  const animatedPop = useAnimatedNumber(population, motion && ambient);

  const provinceName = provinceNameProp ?? (provinceSlug ? slugToTitle(provinceSlug) : '');
  const isCity = provinceSlug ? CITY_SLUGS.includes(provinceSlug) : false;

  const details = geoData?.details ?? null;
  const vi = i18n.language.startsWith('vi');
  const titles = useMemo(
    () => (details?.titles ?? []).map((tt) => ({ ...tt, name: vi && tt.nameVi ? tt.nameVi : tt.name })),
    [details?.titles, vi]
  );
  const funFacts = useMemo(
    () => (vi && details?.funFactsVi?.length ? details.funFactsVi : details?.funFacts ?? []),
    [details?.funFacts, details?.funFactsVi, vi]
  );
  const formerProvinces = details?.formerProvinces ?? [];
  const description = (vi && details?.descriptionVi) || details?.description || null;

  const biome = useMemo(() => {
    if (!provinceSlug) return 'coastal';
    const hintText = [description ?? '', ...titles.map((tt) => tt.name)].join(' ');
    return resolveProvinceBiome(provinceSlug, isCity, hintText);
  }, [provinceSlug, isCity, description, titles]);

  if (!provinceSlug) return null;

  const theme = BIOME_THEMES[biome];
  const imageUrls = getProvinceImages(provinceSlug, countrySlug);
  const minerals = geoData?.minerals ?? [];
  const species = geoData?.species ?? [];
  const natureCount = minerals.length + species.length;

  const heatMapTitle = densityLoaded
    ? t('panel.heatMap.hideTitle')
    : isFetchingDensity
      ? t('panel.heatMap.loadingTitle')
      : t('panel.heatMap.showTitle');

  const formattedPopulation =
    animatedPop != null ? new Intl.NumberFormat(i18n.language).format(animatedPop) : t('panel.noData');

  const handleViewportMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!motion || !ambient) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = ((px - 0.5) * 11).toFixed(1);
    const rx = ((0.5 - py) * 9).toFixed(1);
    e.currentTarget.style.setProperty('--rx', `${rx}deg`);
    e.currentTarget.style.setProperty('--ry', `${ry}deg`);
    e.currentTarget.style.setProperty('--gx', `${Math.round(px * 100)}%`);
    e.currentTarget.style.setProperty('--gy', `${Math.round(py * 100)}%`);
  };

  const handleViewportLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--gx');
    e.currentTarget.style.removeProperty('--gy');
  };

  const toggleHeroMode = () => {
    playSfx('swipe', 0.38);
    setHeroMode((m) => (m === 'diorama' ? 'photo' : 'diorama'));
  };

  return (
    <div
      data-biome={biome}
      className={[
        'pv-root absolute inset-x-2 bottom-2 z-30 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-24 sm:w-[354px]',
        motion ? 'pv-motion lesson-motion' : '',
        night ? 'pv-night' : '',
        ambient ? '' : 'pv-calm',
      ].join(' ')}
    >
      <div className="pv-folio-enter">
        {/* Dragged by its own transform: the wrapper's entrance animation holds its own transform. */}
        <aside
          ref={panelRef}
          style={dragStyle}
          aria-label={t('panel.aria', { name: provinceName })}
          className="pv-folio flex max-h-[78vh] flex-col font-sans sm:max-h-[calc(100vh-116px)]"
        >
          {/* Mahogany & Riveted Brass Cabinet Backdrop */}
          <FolioCabinetFrame />

          {/* ── 1. Top Brass Captain's Nameplate & Mechanical Studs ── */}
          <header className="relative z-[1] mb-2.5 flex items-center justify-between gap-2">
            <div
              {...dragHandle}
              title={tMap('panelDrag.moveHint')}
              className="pv-nameplate cursor-grab touch-none select-none active:cursor-grabbing"
            >
              <BiomeCrestMedallion biome={biome} />
              <h2 className="truncate font-display text-sm font-extrabold uppercase leading-snug tracking-wider">
                {provinceName}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                {...dragHandle}
                aria-label={tMap('panelDrag.move')}
                title={tMap('panelDrag.moveHint')}
                className="pv-stud-btn cursor-grab touch-none active:cursor-grabbing"
              >
                <BrassDragKnob />
              </button>
              <button
                id="btn-province-panel-close"
                type="button"
                aria-label={t('panel.close')}
                title={t('panel.close')}
                onClick={() => {
                  playSfx('popupClose', 0.38);
                  onClose();
                }}
                className="pv-stud-btn cursor-pointer"
              >
                <BrassCloseStud />
              </button>
            </div>
          </header>

          {/* ── 2. Scrollable Recessed Parchment Explorer Body ── */}
          <div className="scroll-slim relative z-[1] flex flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden pr-0.5">
            {/* 3D Pointer-Tracking Brass Stereoscope Viewport */}
            <div className="pv-viewport-stage">
              <div
                onPointerMove={handleViewportMove}
                onPointerLeave={handleViewportLeave}
                className="pv-viewport"
              >
                {heroMode === 'diorama' ? (
                  <ProvinceBiomeDiorama
                    biome={biome}
                    tapHint={t('panel.dioramaTapHint')}
                    interactive={motion}
                  />
                ) : (
                  <ProvinceCarousel key={provinceSlug} urls={imageUrls} name={provinceName} />
                )}

                {/* Optical Curved Glass Glare */}
                <div aria-hidden="true" className="pv-viewport-glare" />

                {/* Deep bottom scrim for crisp highlight ribbon legibility */}
                {titles.length > 0 && !loading && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-[12] h-14 bg-gradient-to-t from-[#140b04]/85 via-[#140b04]/40 to-transparent"
                  />
                )}

                {/* Top-Left Hand-Stamped Wax Type Seal */}
                <div className="pointer-events-none absolute left-2 top-2 z-20">
                  <WaxTypeSeal
                    key={`${provinceSlug}-${isCity}`}
                    label={isCity ? t('panel.city') : t('panel.province')}
                    isCity={isCity}
                  />
                </div>

                {/* Top-Right Brass Flip-Lever (Living Art ↔ Explorer Photos) */}
                <div className="absolute right-2 top-2 z-20">
                  <button
                    type="button"
                    onClick={toggleHeroMode}
                    aria-pressed={heroMode === 'diorama'}
                    className="pv-lever-btn"
                  >
                    {heroMode === 'diorama' ? (
                      <>
                        <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t('panel.viewPhoto')}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
                        <span>{t('panel.viewDiorama')}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Bottom Overlay: Full-width Gold Foil Highlight Ribbon */}
                {titles.length > 0 && !loading && (
                  <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 flex items-end">
                    <span className="pv-highlight-ribbon text-xs font-extrabold uppercase leading-snug tracking-wide">
                      <span aria-hidden="true" className="pv-ribbon-sheen" />
                      <span aria-hidden="true" className="relative z-10">
                        {titles[0].icon}
                      </span>
                      <span className="relative z-10 truncate">{titles[0].name}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* ── Solid Brass Census Odometer + Thermal Radar Heat Map Strip ── */}
            <div className="grid grid-cols-[1fr_auto] items-stretch gap-2">
              <div className="pv-odometer min-w-0">
                <span aria-hidden="true" className="pv-odometer-badge">
                  <Users className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold uppercase leading-snug tracking-wider text-[#fde68a]">
                    {t('panel.population')}
                  </div>
                  {loading ? (
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-block h-4 w-20 animate-pulse rounded bg-amber-100/25"
                    />
                  ) : (
                    <div className="truncate font-display text-base font-extrabold tabular-nums leading-tight text-[#fffdf5]">
                      {formattedPopulation}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                data-active={densityLoaded}
                disabled={!densityLoaded && !population}
                onClick={() => {
                  playUiSound('switch');
                  if (densityLoaded) onClearDensity?.();
                  else onPopulationClick?.();
                }}
                title={heatMapTitle}
                aria-label={heatMapTitle}
                aria-pressed={densityLoaded}
                className="pv-instrument-btn !w-auto shrink-0"
              >
                <ThermalRadarDial active={densityLoaded} loading={isFetchingDensity} />
                <span className="font-display text-xs uppercase leading-snug tracking-wide">
                  {isFetchingDensity
                    ? t('panel.heatMap.loading')
                    : densityLoaded
                      ? t('panel.heatMap.hide')
                      : t('panel.heatMap.show')}
                </span>
              </button>
            </div>

            {/* ── Brass Ledger Index Tabs (Profile · Strata · Nature) ── */}
            {/* Keeps every section 100% visible above the Explore CTA with zero clipped scroll fold! */}
            <div
              role="tablist"
              aria-label={t('panel.tabs.label')}
              className={`pv-tabs ${natureCount > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => {
                  if (activeTab !== 'profile') {
                    playSfx('pageTurn', 0.34);
                    setActiveTab('profile');
                  }
                }}
                className="pv-tab font-display uppercase tracking-wide"
              >
                <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
                  <path d="M2 3.5 C5 2.5 7.5 3 9 4.5 C10.5 3 13 2.5 16 3.5 V14.5 C13 13.5 10.5 14 9 15.5 C7.5 14 5 13.5 2 14.5 Z" fill="currentColor" opacity=".88" />
                </svg>
                <span className="truncate">{t('panel.tabs.profile')}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'strata'}
                onClick={() => {
                  if (activeTab !== 'strata') {
                    playSfx('select', 0.36);
                    setActiveTab('strata');
                  }
                }}
                className="pv-tab font-display uppercase tracking-wide"
              >
                <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
                  <rect x="2" y="2" width="14" height="3.2" rx="1" fill="#65a30d" />
                  <rect x="2" y="6" width="14" height="3.2" rx="1" fill="#d97706" />
                  <rect x="2" y="10" width="14" height="3.2" rx="1" fill="#c2410c" />
                  <rect x="2" y="14" width="14" height="2.6" rx="1" fill="#4f46e5" />
                </svg>
                <span className="truncate">{t('panel.tabs.strata')}</span>
              </button>

              {natureCount > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'nature'}
                  onClick={() => {
                    if (activeTab !== 'nature') {
                      playSfx('bookOpen', 0.34);
                      setActiveTab('nature');
                    }
                  }}
                  className="pv-tab font-display uppercase tracking-wide"
                >
                  <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
                    <path d="M3 14 C3 7.5 7.5 3.5 15 3.5 C15 10 11 14 3 14 Z" fill="#16a34a" />
                    <polygon points="12.5,10 15.5,13 13.8,16 11.2,16 9.5,13" fill="#06b6d4" />
                  </svg>
                  <span className="truncate">
                    {t('panel.tabs.nature')} ({natureCount})
                  </span>
                </button>
              )}
            </div>

            {/* Extra Title Ribbons (if province has more than 1) */}
            {activeTab === 'profile' && titles.length > 1 && !loading && (
              <ul className="flex flex-wrap gap-1.5">
                {titles.slice(1).map((title) => (
                  <li key={title.name} className="pv-highlight-ribbon text-xs font-extrabold uppercase leading-snug tracking-wide">
                    <span aria-hidden="true">{title.icon}</span>
                    <span>{title.name}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* ── Active Ledger Tab Body ── */}
            {activeTab === 'profile' && (
              loading ? (
                <div aria-hidden="true" className="pv-journal-card flex items-start gap-2.5 pl-4">
                  <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-amber-900/15" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 w-24 animate-pulse rounded bg-amber-900/15" />
                    <div className="h-3.5 w-full animate-pulse rounded bg-amber-900/15" />
                    <div className="h-3.5 w-4/5 animate-pulse rounded bg-amber-900/15" />
                  </div>
                </div>
              ) : (
                <MaiFieldGuide
                  provinceSlug={provinceSlug}
                  provinceName={provinceName}
                  description={description}
                  funFacts={funFacts}
                  formerProvinces={formerProvinces}
                  theme={theme}
                />
              )
            )}

            {activeTab === 'strata' && (
              <StrataPeekDrawer key={provinceSlug} minerals={minerals} />
            )}

            {activeTab === 'nature' && !loading && natureCount > 0 && (
              <div className="pv-bay pv-card-flip space-y-2.5 p-2.5">
                {minerals.length > 0 && (
                  <MineralSpecimenGrid minerals={minerals} heading={t('panel.minerals')} />
                )}
                {species.length > 0 && (
                  <SpeciesSpecimenList
                    species={species}
                    heading={t('panel.species')}
                    typeLabel={(type) => t(`panel.speciesType.${type}`, { defaultValue: type })}
                  />
                )}
              </div>
            )}
          </div>

          {/* ── 3. Always-Visible Mechanical Emerald & Brass Clockwork Drill Hatch CTA ── */}
          <footer className="relative z-[1] mt-2.5 border-t border-amber-700/35 pt-2">
            <button
              id="btn-look-forward-province"
              type="button"
              onClick={() => {
                playSfx('stamp', 0.42);
                onLookForward();
              }}
              aria-describedby="pdp-look-forward-hint"
              className="pv-drill-cta font-display text-sm font-extrabold uppercase leading-snug tracking-wider"
            >
              <ClockworkDrillEmblem />
              <span>{t('panel.lookForward')}</span>
            </button>
            <p
              id="pdp-look-forward-hint"
              className="mt-1 text-center text-xs font-bold leading-snug"
              style={{ color: 'var(--pv-ink-muted)' }}
            >
              {t('panel.lookForwardHint')}
            </p>
          </footer>
        </aside>
      </div>
    </div>
  );
}

// ─── Helpers & Specimen Pieces ────────────────────────────────────────────────

/** Smooth odometer roll-up counter; honours reduced motion & low graphics tier. */
function useAnimatedNumber(target: number | null, enabled: boolean): number | null {
  const [display, setDisplay] = useState<number | null>(target);

  useEffect(() => {
    if (target == null) {
      setDisplay(null);
      return;
    }
    if (!enabled) {
      setDisplay(target);
      return;
    }
    const start = Math.floor(target * 0.78);
    const duration = 440;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (target - start) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, enabled]);

  return display;
}

/** Taped explorer postcard photo carousel with brass arrows and rubber postmark. */
function ProvinceCarousel({ urls, name }: { urls: string[]; name: string }) {
  const { t } = useTranslation('province');
  const [index, setIndex] = useState(0);
  const count = urls.length;
  const hasMultiple = count > 1;
  const current = count > 0 ? index % count : 0;

  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => clearInterval(timer);
  }, [hasMultiple, count]);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#2b2f45]"
      role="group"
      aria-roledescription="carousel"
    >
      {urls.map((url, idx) => (
        <img
          key={url}
          src={url}
          alt={t('panel.imageAlt', { name, index: idx + 1 })}
          aria-hidden={idx !== current || undefined}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(OFFLINE_PROVINCE_IMAGE)) {
              e.currentTarget.src = OFFLINE_PROVINCE_IMAGE;
            }
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
            idx === current ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Hand-inked explorer postmark */}
      <PostmarkOverlay />

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label={t('panel.prevImage')}
            onClick={() => {
              playUiSound('tap');
              setIndex((prev) => (prev - 1 + count) % count);
            }}
            className="pv-stud-btn absolute left-1.5 top-1/2 z-20 -translate-y-1/2 cursor-pointer border border-[#593207] bg-gradient-to-b from-[#fff3c2] to-[#d99b2a] text-[#3a1d04] shadow"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('panel.nextImage')}
            onClick={() => {
              playUiSound('tap');
              setIndex((prev) => (prev + 1) % count);
            }}
            className="pv-stud-btn absolute right-1.5 top-1/2 z-20 -translate-y-1/2 cursor-pointer border border-[#593207] bg-gradient-to-b from-[#fff3c2] to-[#d99b2a] text-[#3a1d04] shadow"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="sr-only" aria-live="polite">
            {t('panel.imageStatus', { index: current + 1, total: count })}
          </span>
        </>
      )}
    </div>
  );
}

function MineralSpecimenGrid({
  minerals,
  heading,
}: {
  minerals: ProvinceMineral[];
  heading: string;
}) {
  return (
    <div>
      <h3
        className="font-display text-xs font-extrabold uppercase tracking-wider"
        style={{ color: 'var(--pv-accent)' }}
      >
        {heading}
      </h3>
      <ul className="mt-1.5 grid grid-cols-2 gap-1.5">
        {minerals.map(({ id, mineral }) => (
          <li
            key={id}
            title={mineral.description || undefined}
            className="group flex items-center gap-2 rounded-xl border p-1.5 transition hover:-translate-y-0.5"
            style={{ borderColor: 'var(--pv-bay-border)', backgroundColor: 'var(--pv-note-bg)' }}
          >
            {mineral.iconUrl ? (
              <img
                src={mineral.iconUrl}
                alt=""
                aria-hidden="true"
                className="h-6 w-6 shrink-0 object-contain transition-transform group-hover:scale-110"
              />
            ) : (
              <img src={UI_SPRITES.star} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
            )}
            <span className="min-w-0 truncate text-xs font-extrabold" style={{ color: 'var(--pv-ink)' }}>
              {mineral.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpeciesSpecimenList({
  species,
  heading,
  typeLabel,
}: {
  species: ProvinceSpecies[];
  heading: string;
  typeLabel: (type: ProvinceSpecies['species']['type']) => string;
}) {
  return (
    <div>
      <h3
        className="font-display text-xs font-extrabold uppercase tracking-wider"
        style={{ color: 'var(--pv-accent)' }}
      >
        {heading}
      </h3>
      <ul className="mt-1.5 flex flex-col gap-1.5">
        {species.map(({ id, species: s }) => (
          <li
            key={id}
            className="group flex items-start gap-2 rounded-xl border p-2 transition hover:-translate-y-0.5"
            style={{ borderColor: 'var(--pv-bay-border)', backgroundColor: 'var(--pv-note-bg)' }}
          >
            <img
              src={s.iconUrl || UI_SPRITES.checkGreen}
              alt=""
              aria-hidden="true"
              className="mt-0.5 h-7 w-7 shrink-0 object-contain transition-transform group-hover:scale-110"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-extrabold" style={{ color: 'var(--pv-ink)' }}>
                  {s.name}
                </span>
                <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-xs font-extrabold" style={{ color: 'var(--pv-accent)' }}>
                  {typeLabel(s.type)}
                </span>
              </div>
              {s.description && (
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--pv-ink-muted)' }}>
                  {s.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
