import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { GitMerge, Map as MapIcon, Move, Telescope, Users, X } from 'lucide-react';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import { useProvinceGeoData } from '../../hooks/useProvinceGeoData';
import type { ProvinceMineral, ProvinceSpecies } from '../../hooks/useProvinceGeoData';
import { getProvinceImages, OFFLINE_PROVINCE_IMAGE } from '../../utils/provinceImages';
import { slugToTitle } from '../../utils/provinceName';
import GameButton from './skin/GameButton';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import SkinFrame from './skin/SkinFrame';
import { buttonPiece, ON_COLOR, roundButtonSrc, UI_SPRITES } from './skin/uiSkin';

// ─── ProvinceDetailsPanel ─────────────────────────────────────────────────────

interface ProvinceDetailsPanelProps {
  provinceSlug: string | null;
  /** The real (accented) name; the title-cased slug is used until it loads. */
  provinceName?: string;
  /** Slug of the open country, for a country photo when the province has none. */
  countrySlug?: string | null;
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
const FUN_FACTS_COLLAPSE_THRESHOLD = 2;
/** Muted text that still clears 4.5:1 on the grey panel and the white wells. */
const MUTED = '#4a4f68';

export default function ProvinceDetailsPanel({
  provinceSlug,
  provinceName: provinceNameProp,
  countrySlug,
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
  const { ref: panelRef, style: dragStyle, handleProps: dragHandle } = useDraggablePanel<HTMLElement>('pawpaths_province_panel_offset');
  const [funFactsExpanded, setFunFactsExpanded] = useState(false);

  if (!provinceSlug) return null;

  const provinceName = provinceNameProp ?? slugToTitle(provinceSlug);
  const isCity = CITY_SLUGS.includes(provinceSlug);

  const population = geoData?.statistics?.[0]?.population;
  const imageUrls = getProvinceImages(provinceSlug, countrySlug);
  const minerals = geoData?.minerals ?? [];
  const species = geoData?.species ?? [];

  const details = geoData?.details ?? null;
  // Vietnamese content when the game is in Vietnamese and it has been translated.
  const vi = i18n.language.startsWith('vi');
  const titles = (details?.titles ?? []).map((tt) => ({ ...tt, name: vi && tt.nameVi ? tt.nameVi : tt.name }));
  const funFacts = vi && details?.funFactsVi?.length ? details.funFactsVi : details?.funFacts ?? [];
  const formerProvinces = details?.formerProvinces ?? [];
  const description = (vi && details?.descriptionVi) || details?.description || null;
  const hasAnyContent = titles.length > 0 || !!description || funFacts.length > 0 || formerProvinces.length > 0;
  const visibleFacts =
    funFactsExpanded || funFacts.length <= FUN_FACTS_COLLAPSE_THRESHOLD
      ? funFacts
      : funFacts.slice(0, FUN_FACTS_COLLAPSE_THRESHOLD);
  const hiddenFactCount = funFacts.length - FUN_FACTS_COLLAPSE_THRESHOLD;

  const heatMapTitle = densityLoaded
    ? t('panel.heatMap.hideTitle')
    : isFetchingDensity
      ? t('panel.heatMap.loadingTitle')
      : t('panel.heatMap.showTitle');

  return (
    <div className="pdp-anim absolute inset-x-2 bottom-2 z-30 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-24 sm:w-80">
      <style>{`
        @keyframes pdp-slide-in {
          from { opacity: 0; transform: translateY(16px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        .pdp-anim { animation: pdp-slide-in 0.35s cubic-bezier(0.16,1,0.3,1) both; }
        @media (prefers-reduced-motion: reduce) { .pdp-anim { animation: none; } }
      `}</style>

      {/* Dragged by its own transform: the wrapper's slide-in animation holds a transform of its own. */}
      <GamePanel
        as="aside"
        ref={panelRef}
        style={dragStyle}
        aria-label={t('panel.aria', { name: provinceName })}
        title={
          <span {...dragHandle} title={tMap('panelDrag.moveHint')} className="block cursor-grab touch-none select-none active:cursor-grabbing">
            {provinceName}
          </span>
        }
        headerColor="blue"
        headerExtra={
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              {...dragHandle}
              aria-label={tMap('panelDrag.move')}
              title={tMap('panelDrag.moveHint')}
              className="flex h-8 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:cursor-grabbing"
            >
              <Move className="h-4 w-4" aria-hidden="true" />
            </button>
            <GameIconButton id="btn-province-panel-close" label={t('panel.close')} sprite="close" onClick={onClose} />
          </div>
        }
        className="max-h-[70vh] font-sans drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:max-h-[calc(100vh-120px)]"
        bodyClassName="scroll-slim flex flex-col gap-3 overflow-y-auto overflow-x-hidden px-1.5"
      >
        {/* ── Photo carousel (keyed so the photo index resets per province) ── */}
        <ProvinceCarousel
          key={provinceSlug}
          urls={imageUrls}
          name={provinceName}
          badge={
            <SkinFrame
              skin={buttonPiece(isCity ? 'yellow' : 'green', 'rectangle', 'flat', 0.25)}
              className="px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider"
              style={{ color: ON_COLOR[isCity ? 'yellow' : 'green'] }}
            >
              {isCity ? t('panel.city') : t('panel.province')}
            </SkinFrame>
          }
        />

        {/* ── Population + heat map ── */}
        <GameWell className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1.5 py-1">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center"
            style={{ ...skinFill('green'), color: ON_COLOR.green }}
            aria-hidden="true"
          >
            <Users className="h-5 w-5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: MUTED }}>
              {t('panel.population')}
            </span>
            {loading ? (
              <span className="mt-0.5 h-4 w-24 animate-pulse rounded bg-[#d4d6e0]" aria-hidden="true" />
            ) : (
              <span className="text-base font-extrabold text-[#2b2f45]">
                {population ? new Intl.NumberFormat(i18n.language).format(population) : t('panel.noData')}
              </span>
            )}
          </div>
          <GameButton
            size="sm"
            color={densityLoaded ? 'red' : 'green'}
            loading={isFetchingDensity}
            disabled={!densityLoaded && !population}
            onClick={densityLoaded ? onClearDensity : onPopulationClick}
            title={heatMapTitle}
            aria-label={heatMapTitle}
            icon={densityLoaded ? <X className="h-4 w-4" aria-hidden="true" /> : <MapIcon className="h-4 w-4" aria-hidden="true" />}
            style={{ minHeight: 44 }}
            className="ml-auto"
          >
            {isFetchingDensity
              ? t('panel.heatMap.loading')
              : densityLoaded
                ? t('panel.heatMap.hide')
                : t('panel.heatMap.show')}
          </GameButton>
        </GameWell>

        {/* ── Province rich content ── */}
        {hasAnyContent && !loading && (
          <section className="flex flex-col gap-2">
            {titles.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {titles.map((title) => (
                  <SkinFrame
                    as="li"
                    key={title.name}
                    skin={buttonPiece('yellow', 'rectangle', 'flat', 0.25)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide"
                    style={{ color: ON_COLOR.yellow }}
                  >
                    <span aria-hidden="true">{title.icon}</span>
                    {title.name}
                  </SkinFrame>
                ))}
              </ul>
            )}

            {description && (
              <GameWell className="px-2 py-1.5">
                <SectionHeading>{t('panel.about')}</SectionHeading>
                <p className="mt-1 text-[13px] leading-relaxed text-[#2b2f45]">{description}</p>
              </GameWell>
            )}

            {funFacts.length > 0 && (
              <GameWell className="px-2 py-1.5">
                <SectionHeading>{t('panel.funFacts')}</SectionHeading>
                <ol className="mt-1.5 flex flex-col gap-2">
                  {visibleFacts.map((fact, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-[#2b2f45]">
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center pb-0.5 text-xs font-extrabold text-[#0b2545]"
                        style={{ backgroundImage: `url("${roundButtonSrc('blue')}")`, backgroundSize: '100% 100%' }}
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0">{fact}</span>
                    </li>
                  ))}
                </ol>
                {hiddenFactCount > 0 && (
                  <GameButton
                    size="sm"
                    color="grey"
                    aria-expanded={funFactsExpanded}
                    onClick={() => setFunFactsExpanded((v) => !v)}
                    style={{ minHeight: 44 }}
                    className="mt-2 w-full"
                  >
                    {funFactsExpanded ? t('panel.showLess') : t('panel.showMore', { count: hiddenFactCount })}
                  </GameButton>
                )}
              </GameWell>
            )}

            {formerProvinces.length > 0 && (
              <p className="flex items-start gap-1.5 px-1 text-xs leading-relaxed" style={{ color: MUTED }}>
                <GitMerge className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold">{t('panel.formedFrom')}</span> {formerProvinces.join(', ')}
                </span>
              </p>
            )}
          </section>
        )}

        {/* ── Minerals ── */}
        {!loading && minerals.length > 0 && <MineralList minerals={minerals} heading={t('panel.minerals')} />}

        {/* ── Species ── */}
        {!loading && species.length > 0 && (
          <SpeciesList
            species={species}
            heading={t('panel.species')}
            typeLabel={(type) => t(`panel.speciesType.${type}`, { defaultValue: type })}
          />
        )}

        {/* ── Explore divider ── */}
        <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
          <div className="h-0.5 flex-1 rounded bg-[#9a9caf]" />
          <span className="px-1 text-[11px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
            {t('panel.explore')}
          </span>
          <div className="h-0.5 flex-1 rounded bg-[#9a9caf]" />
        </div>

        {/* ── Look Forward CTA ── */}
        <div className="flex shrink-0 flex-col gap-1.5 pb-1">
          <GameButton
            id="btn-look-forward-province"
            color="green"
            size="md"
            onClick={onLookForward}
            icon={<Telescope className="h-5 w-5 shrink-0" aria-hidden="true" />}
            className="w-full"
            aria-describedby="pdp-look-forward-hint"
          >
            {t('panel.lookForward')}
          </GameButton>
          <p id="pdp-look-forward-hint" className="text-center text-xs font-semibold" style={{ color: MUTED }}>
            {t('panel.lookForwardHint')}
          </p>
          <p className="text-center text-[11px] font-medium" style={{ color: MUTED }}>
            {t('panel.layers')}
          </p>
        </div>
      </GamePanel>
    </div>
  );
}

// ─── Pieces ───────────────────────────────────────────────────────────────────

/** Small square pack tile used as an icon backdrop. */
function skinFill(color: 'green' | 'blue' | 'yellow') {
  return {
    backgroundImage: `url("${buttonPiece(color, 'square', 'depth_flat').src}")`,
    backgroundSize: '100% 100%',
  };
}

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2b2f45]">
      <img src={UI_SPRITES.star} alt="" aria-hidden="true" className="h-4 w-4" />
      {children}
    </h3>
  );
}

interface ProvinceCarouselProps {
  urls: string[];
  name: string;
  badge: ReactNode;
}

/** Province photos inside the pack's portrait frame, auto-rotating every 4s. */
function ProvinceCarousel({ urls, name, badge }: ProvinceCarouselProps) {
  const { t } = useTranslation('province');
  const [index, setIndex] = useState(0);
  const count = urls.length;
  const hasMultiple = count > 1;
  const current = count > 0 ? index % count : 0;

  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasMultiple, count]);

  return (
    <SkinFrame
      skin="portrait"
      className="relative h-36 w-full shrink-0 overflow-hidden bg-[#2b2f45] sm:h-40"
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
            // A dead remote photo shows the local scenery instead of a broken image.
            if (!e.currentTarget.src.endsWith(OFFLINE_PROVINCE_IMAGE)) e.currentTarget.src = OFFLINE_PROVINCE_IMAGE;
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
            idx === current ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      <div className="absolute left-1.5 top-1.5 z-10">{badge}</div>

      {hasMultiple && (
        <>
          <GameIconButton
            label={t('panel.prevImage')}
            sprite="arrowLeft"
            size={40}
            onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
            className="absolute left-1 top-1/2 z-10 -translate-y-1/2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          />
          <GameIconButton
            label={t('panel.nextImage')}
            sprite="arrowRight"
            size={40}
            onClick={() => setIndex((prev) => (prev + 1) % count)}
            className="absolute right-1 top-1/2 z-10 -translate-y-1/2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          />

          <div className="absolute bottom-1.5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5" aria-hidden="true">
            {urls.map((url, idx) => (
              <span
                key={url}
                className={`h-2.5 rounded-full border-2 border-[#2b2f45] transition-all ${
                  idx === current ? 'w-5 bg-[#ffcc00]' : 'w-2.5 bg-white'
                }`}
              />
            ))}
          </div>
          <span className="sr-only" aria-live="polite">
            {t('panel.imageStatus', { index: current + 1, total: count })}
          </span>
        </>
      )}
    </SkinFrame>
  );
}

function MineralList({ minerals, heading }: { minerals: ProvinceMineral[]; heading: string }) {
  return (
    <GameWell className="px-2 py-1.5">
      <SectionHeading>{heading}</SectionHeading>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {minerals.map(({ id, mineral }) => (
          <SkinFrame
            as="li"
            key={id}
            skin={buttonPiece('grey', 'rectangle', 'flat', 0.25)}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold"
            style={{ color: ON_COLOR.grey }}
            title={mineral.description || undefined}
          >
            {mineral.iconUrl && <img src={mineral.iconUrl} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />}
            {mineral.name}
          </SkinFrame>
        ))}
      </ul>
    </GameWell>
  );
}

function SpeciesList({
  species,
  heading,
  typeLabel,
}: {
  species: ProvinceSpecies[];
  heading: string;
  typeLabel: (type: ProvinceSpecies['species']['type']) => string;
}) {
  return (
    <GameWell className="px-2 py-1.5">
      <SectionHeading>{heading}</SectionHeading>
      <ul className="mt-1.5 flex flex-col gap-2">
        {species.map(({ id, species: s }) => (
          <li key={id} className="flex gap-2">
            <img
              src={s.iconUrl || UI_SPRITES.checkGreen}
              alt=""
              aria-hidden="true"
              className="mt-0.5 h-6 w-6 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-[13px] font-bold text-[#2b2f45]">{s.name}</span>
                <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: MUTED }}>
                  {typeLabel(s.type)}
                </span>
              </div>
              {s.description && <p className="text-xs leading-relaxed" style={{ color: MUTED }}>{s.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </GameWell>
  );
}
