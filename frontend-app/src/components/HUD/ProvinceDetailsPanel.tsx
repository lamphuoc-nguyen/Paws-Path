import { useState, useEffect } from 'react';
import { useProvinceGeoData } from '../../hooks/useProvinceGeoData';
import { getProvinceImages } from '../../utils/provinceImages';

// ─── ProvinceDetailsPanel ─────────────────────────────────────────────────────

interface ProvinceDetailsPanelProps {
  provinceSlug: string | null;
  onClose: () => void;
  onLookForward: () => void;
  onPopulationClick?: () => void;
  onClearDensity?: () => void;
  isFetchingDensity?: boolean;
  densityLoaded?: boolean;
}

export default function ProvinceDetailsPanel({
  provinceSlug,
  onClose,
  onLookForward,
  onPopulationClick,
  onClearDensity,
  isFetchingDensity = false,
  densityLoaded = false,
}: ProvinceDetailsPanelProps) {
  const { data: geoData, loading } = useProvinceGeoData(provinceSlug);
  const [funFactsExpanded, setFunFactsExpanded] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Reset image index when province changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [provinceSlug]);

  if (!provinceSlug) return null;

  const provinceName = provinceSlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const population = geoData?.statistics?.[0]?.population;
  const imageUrls = getProvinceImages(provinceSlug);
  const hasMultipleImages = imageUrls.length > 1;

  // Auto-rotate images
  useEffect(() => {
    if (!hasMultipleImages) return;
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasMultipleImages, imageUrls.length]);

  const details = geoData?.details ?? null;
  const hasTitles = (details?.titles?.length ?? 0) > 0;
  const hasDescription = !!details?.description;
  const hasFunFacts = (details?.funFacts?.length ?? 0) > 0;
  const hasFormerProvinces = (details?.formerProvinces?.length ?? 0) > 0;
  const hasAnyContent = hasTitles || hasDescription || hasFunFacts || hasFormerProvinces;
  const FUN_FACTS_COLLAPSE_THRESHOLD = 2;
  const funFacts = details?.funFacts ?? [];
  const visibleFacts =
    funFactsExpanded || funFacts.length <= FUN_FACTS_COLLAPSE_THRESHOLD
      ? funFacts
      : funFacts.slice(0, FUN_FACTS_COLLAPSE_THRESHOLD);

  return (
    <div className="absolute top-24 right-5 w-72 z-30" style={{ animation: 'pdp-slide-in 0.35s cubic-bezier(0.16,1,0.3,1) both' }}>
      <style>{`
        @keyframes pdp-slide-in {
          from { opacity: 0; transform: translateX(24px) scale(0.97); }
          to   { opacity: 1; transform: translateX(0)   scale(1);    }
        }
        .pdp-scroll::-webkit-scrollbar { width: 4px; }
        .pdp-scroll::-webkit-scrollbar-track { background: transparent; }
        .pdp-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 4px; }
        .pdp-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.3); }
      `}</style>

      <div
        className="relative rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[calc(100vh-120px)]"
        style={{
          background: 'linear-gradient(160deg, rgba(15,23,42,0.96) 0%, rgba(20,30,48,0.98) 100%)',
          border: '1px solid rgba(255,255,255,0.10)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* ── Hero image ── */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden group">
          {imageUrls.map((url, idx) => (
            <img
              key={url}
              src={url}
              alt={`${provinceName} ${idx + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === currentImageIndex ? 'opacity-100' : 'opacity-0'
                }`}
              style={{ filter: 'brightness(0.75) saturate(1.1)' }}
            />
          ))}
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(15,23,42,0.85) 100%)',
            }}
          />

          {/* Carousel controls */}
          {hasMultipleImages && (
            <>
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? imageUrls.length - 1 : prev - 1))}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/40 text-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 z-10"
              >
                ‹
              </button>
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/40 text-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 z-10"
              >
                ›
              </button>
            </>
          )}

          {/* Close button */}
          <button
            id="btn-province-panel-close"
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:text-white transition-colors z-10"
            style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}
          >
            ✕
          </button>

          {/* Province name pinned to image bottom */}
          <div className="absolute bottom-0 left-0 w-full px-4 pb-3 z-10">
            <div className="flex items-center gap-2 mb-0.5">
              {(() => {
                const isCity = ['ha-noi', 'tp-ho-chi-minh', 'hai-phong', 'da-nang', 'can-tho', 'hue', 'dong-nai'].includes(provinceSlug);
                return (
                  <span
                    className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                    style={isCity ? {
                      background: 'rgba(253,224,71,0.2)',
                      color: '#fde047',
                      border: '1px solid rgba(253,224,71,0.35)',
                    } : {
                      background: 'rgba(134,239,172,0.2)',
                      color: '#86efac',
                      border: '1px solid rgba(134,239,172,0.35)',
                    }}
                  >
                    {isCity ? 'City' : 'Province'}
                  </span>
                );
              })()}
            </div>
            <h2 className="text-white text-xl font-extrabold tracking-tight leading-snug drop-shadow-lg">
              {provinceName}
            </h2>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="px-4 pt-3 pb-4 flex flex-col gap-3 overflow-y-auto pdp-scroll">

          {/* Population stat */}
          <div
            className="flex items-center gap-3 rounded-xl px-3 py-2.5"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0"
              style={{ background: 'rgba(52,211,153,0.15)' }}
            >
              👥
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Population
              </span>
              {loading ? (
                <div className="h-4 w-24 rounded bg-slate-700/60 animate-pulse mt-0.5" />
              ) : (
                <span className="text-sm font-bold text-emerald-300">
                  {population ? population.toLocaleString() : 'No data'}
                </span>
              )}
            </div>
            {/* Heat-map trigger button */}
            <button
              onClick={densityLoaded ? onClearDensity : onPopulationClick}
              disabled={isFetchingDensity || (!densityLoaded && !population)}
              title={
                densityLoaded
                  ? 'Disable population density heat map'
                  : isFetchingDensity
                    ? 'Loading heat map…'
                    : 'Show population density heat map'
              }
              className={[
                'ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                densityLoaded
                  ? 'bg-red-500/20 text-red-300 border border-red-400/40 hover:bg-red-500/30 hover:border-red-400/60 hover:scale-105 active:scale-95'
                  : isFetchingDensity
                    ? 'bg-slate-700/60 text-slate-400 border border-slate-600/40 cursor-wait'
                    : !population
                      ? 'bg-slate-700/30 text-slate-600 border border-slate-700/30 cursor-not-allowed'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/25 hover:border-emerald-400/60 hover:scale-105 active:scale-95',
              ].join(' ')}
            >
              {isFetchingDensity ? (
                <>
                  <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Loading…
                </>
              ) : densityLoaded ? (
                <>
                  <span className="text-[10px]">✕</span>
                  Disable
                </>
              ) : (
                <>
                  <span>🗺️</span>
                  Heat Map
                </>
              )}
            </button>
          </div>

          {/* ── Province rich content block ── */}
          {hasAnyContent && !loading && (
            <div
              className="flex flex-col gap-2.5 rounded-xl px-3 py-3"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              {/* Title badges */}
              {hasTitles && (
                <div className="flex flex-wrap gap-1.5">
                  {details!.titles.map((t) => (
                    <span
                      key={t.name}
                      className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                      style={{
                        background: 'rgba(251,191,36,0.12)',
                        color: '#fbbf24',
                        border: '1px solid rgba(251,191,36,0.28)',
                      }}
                    >
                      <span>{t.icon}</span>
                      {t.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Description */}
              {hasDescription && (
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {details!.description}
                </p>
              )}

              {/* Fun Facts */}
              {hasFunFacts && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px]">💡</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                      Fun Facts
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1.5 pl-0">
                    {visibleFacts.map((fact, i) => (
                      <li
                        key={i}
                        className="flex gap-2 text-[11px] text-slate-300 leading-relaxed"
                      >
                        <span
                          className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold"
                          style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}
                        >
                          {i + 1}
                        </span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                  {funFacts.length > FUN_FACTS_COLLAPSE_THRESHOLD && (
                    <button
                      onClick={() => setFunFactsExpanded((v) => !v)}
                      className="mt-1.5 text-[10px] font-semibold text-emerald-500 hover:text-emerald-400 transition-colors"
                    >
                      {funFactsExpanded
                        ? '▲ Show less'
                        : `▼ Show ${funFacts.length - FUN_FACTS_COLLAPSE_THRESHOLD} more`}
                    </button>
                  )}
                </div>
              )}

              {/* Former provinces (merger history) */}
              {hasFormerProvinces && (
                <p
                  className="text-[10px] leading-relaxed"
                  style={{ color: 'rgba(148,163,184,0.7)' }}
                >
                  <span className="mr-1">🔀</span>
                  <span className="font-semibold">Formed from:</span>{' '}
                  {details!.formerProvinces.join(', ')}
                </p>
              )}
            </div>
          )}

          {/* Divider with geological label */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold px-1">
              Explore
            </span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
          </div>


          {/* Look Forward CTA */}
          <button
            id="btn-look-forward-province"
            onClick={onLookForward}
            className="group relative shrink-0 w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl font-bold text-sm overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #065f46 0%, #064e3b 50%, #022c22 100%)',
              border: '1px solid rgba(52,211,153,0.35)',
              boxShadow: '0 4px 24px rgba(52,211,153,0.15), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            {/* Shimmer layer */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background:
                  'linear-gradient(105deg, transparent 30%, rgba(134,239,172,0.08) 50%, transparent 70%)',
              }}
            />

            <div className="flex items-center gap-2.5 relative">
              <span className="text-xl">🔭</span>
              <div className="text-left">
                <div className="text-emerald-200 font-extrabold text-sm tracking-tight leading-tight">
                  Look Forward into Province
                </div>
                <div className="text-emerald-500 text-[10px] font-medium mt-0.5">
                  View geological stratification
                </div>
              </div>
            </div>

            <div
              className="relative flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              style={{ background: 'rgba(52,211,153,0.2)' }}
            >
              <span className="text-emerald-300 text-sm font-bold">→</span>
            </div>
          </button>

          {/* Subtle geological texture hint */}
          <p className="text-center text-[10px] text-slate-600 font-medium shrink-0">
            Organic · Topsoil · Subsoil · Bedrock
          </p>
        </div>
      </div>
    </div>
  );
}
