import React, { useMemo, memo } from 'react';
import type { RegionCrossSectionData } from '../types/geography';

// ─── Props ────────────────────────────────────────────────────────────────────

interface EarthCrossSectionProps {
  data: RegionCrossSectionData | null;
  loading: boolean;
  entityName: string;
  entityFlag: string;
  onBackToGlobe: () => void;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface LayerCardProps {
  item: LayerItem;
  accentClass: string;
  badgeClass: string;
}

const LayerCard = memo(function LayerCard({ item, accentClass, badgeClass }: LayerCardProps) {
  return (
    <div
      className={`
        group flex items-start gap-4 rounded-2xl p-5
        bg-white/10 backdrop-blur-sm border border-white/20
        hover:bg-white/20 hover:border-white/40 hover:scale-[1.02]
        transition-all duration-200 cursor-default shadow-lg
      `}
    >
      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-black/20 flex items-center justify-center text-3xl shadow-inner">
        {item.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className={`font-bold text-lg leading-snug ${accentClass}`}>{item.name}</h3>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${badgeClass}`}>
            {item.type.replace('_', ' ')}
          </span>
        </div>
        <p className="text-white/70 text-sm leading-relaxed">{item.description}</p>
      </div>
    </div>
  );
});

interface ZoneHeaderProps {
  emoji: string;
  title: string;
  subtitle: string;
  itemCount: number;
  countLabel: string;
  titleClass: string;
  subtitleClass: string;
  badgeClass: string;
}

const ZoneHeader = memo(function ZoneHeader({
  emoji, title, subtitle, itemCount, countLabel,
  titleClass, subtitleClass, badgeClass,
}: ZoneHeaderProps) {
  return (
    <div className="text-center mb-10 pt-2">
      <div className="text-6xl mb-4 drop-shadow-lg">{emoji}</div>
      <h2 className={`text-4xl font-extrabold tracking-tight mb-1 ${titleClass}`}>{title}</h2>
      <p className={`text-base font-medium mb-4 ${subtitleClass}`}>{subtitle}</p>
      <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest ${badgeClass}`}>
        {itemCount} {countLabel}
      </span>
    </div>
  );
});

// ─── Reusable ZoneSection ──────────────────────────────────────────────────────

interface ZoneSectionProps {
  id: string;
  bgClass: string;
  decorations?: React.ReactNode;
  emoji: string;
  title: string;
  subtitle: string;
  items: LayerItem[];
  headerTitleClass: string;
  headerSubtitleClass: string;
  headerBadgeClass: string;
  accentClass: string;
  badgeClass: string;
  arrowColor?: string;
  isLast?: boolean;
  onBackToGlobe?: () => void;
}

export interface LayerItem {
  name: string;
  type: string;
  icon: React.ReactNode;
  description: string;
}

const ZoneSection = memo(function ZoneSection({
  id, bgClass, decorations, emoji, title, subtitle, items,
  headerTitleClass, headerSubtitleClass, headerBadgeClass,
  accentClass, badgeClass, arrowColor, isLast, onBackToGlobe
}: ZoneSectionProps) {
  return (
    <section id={id} className={`min-h-screen relative overflow-hidden ${bgClass}`}>
      {decorations}
      <div className="relative z-10 max-w-3xl mx-auto px-6 py-28">
        <ZoneHeader
          emoji={emoji}
          title={title}
          subtitle={subtitle}
          itemCount={items.length}
          countLabel="items"
          titleClass={headerTitleClass}
          subtitleClass={headerSubtitleClass}
          badgeClass={headerBadgeClass}
        />
        <div className="flex flex-col gap-4">
          {items.map(item => (
            <LayerCard key={item.name} item={item} accentClass={accentClass} badgeClass={badgeClass} />
          ))}
        </div>
        {!isLast ? (
          <div className={`text-center mt-14 text-4xl animate-bounce ${arrowColor}`}>↓</div>
        ) : (
          <>
            <div className="mt-16 text-center">
              <div className="inline-flex items-center gap-2 bg-slate-700/50 border border-slate-600/50 rounded-full px-5 py-2.5">
                <span className="text-lg">🔩</span>
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-widest">
                  You've reached the bottom
                </span>
              </div>
            </div>
            <div className="mt-8 flex justify-center">
              <button
                id="btn-back-to-globe-bottom"
                onClick={onBackToGlobe}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 border border-slate-500/60 hover:border-emerald-500/50 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/10 group"
              >
                <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
                Back to Globe
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
});

// ─── EarthCrossSection ────────────────────────────────────────────────────────

export default function EarthCrossSection({ data, loading, entityName, entityFlag, onBackToGlobe }: EarthCrossSectionProps) {
  const mappedLayers = useMemo(() => {
    if (!data) return { surface: [], soil: [], bedrock: [] };

    const surface: LayerItem[] = (data.species || []).map(s => {
      let iconElement: React.ReactNode;
      if (s.iconUrl) {
        iconElement = <img src={s.iconUrl} alt={s.name} className="w-8 h-8 object-contain" />;
      } else {
        iconElement = s.type === 'FLORA' ? '🌸' : '🐘';
      }
      return {
        name: s.name,
        type: s.type.toLowerCase(),
        icon: iconElement,
        description: s.description || `${s.name} is a ${s.type.toLowerCase()} species.`,
      };
    });

    const soil: LayerItem[] = (data.climates || []).map(c => {
      let iconElement: React.ReactNode;
      if (c.colorCode) {
        iconElement = <div className="w-6 h-6 rounded-full border border-black/20 shadow-sm" style={{ backgroundColor: c.colorCode }} />;
      } else {
        iconElement = '⛅';
      }
      return {
        name: c.name,
        type: 'climate',
        icon: iconElement,
        description: c.description || `Climate zone characterized by ${c.name}.`,
      };
    });

    const bedrock: LayerItem[] = (data.minerals || []).map(m => {
      let iconElement: React.ReactNode;
      if (m.iconUrl) {
        iconElement = <img src={m.iconUrl} alt={m.name} className="w-8 h-8 object-contain" />;
      } else {
        iconElement = '🪨';
      }
      return {
        name: m.name,
        type: 'mineral',
        icon: iconElement,
        description: m.description || `A mineral deposit of ${m.name}.`,
      };
    });

    return { surface, soil, bedrock };
  }, [data]);

  const ZONES = useMemo<ZoneSectionProps[]>(() => [
    {
      id: 'zone-surface',
      bgClass: 'bg-gradient-to-b from-sky-400 to-green-500',
      decorations: (
        <>
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-600/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />
        </>
      ),
      emoji: '🌿',
      title: 'Surface',
      subtitle: 'Delicacies & Flora at ground level',
      items: mappedLayers.surface,
      headerTitleClass: 'text-white drop-shadow',
      headerSubtitleClass: 'text-white/75',
      headerBadgeClass: 'bg-white/20 text-white border border-white/30',
      accentClass: 'text-white',
      badgeClass: 'bg-white/25 text-white border border-white/30',
      arrowColor: 'text-white/50',
    },
    {
      id: 'zone-soil',
      bgClass: 'bg-amber-800',
      decorations: (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-amber-700/60 to-amber-900/80 pointer-events-none" />
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.3) 5px, rgba(0,0,0,0.3) 6px)',
            }}
          />
        </>
      ),
      emoji: '🌱',
      title: 'Soil',
      subtitle: 'Agricultural crops & farming heritage',
      items: mappedLayers.soil,
      headerTitleClass: 'text-amber-100 drop-shadow',
      headerSubtitleClass: 'text-amber-200/80',
      headerBadgeClass: 'bg-amber-600/50 text-amber-100 border border-amber-400/40',
      accentClass: 'text-amber-100',
      badgeClass: 'bg-amber-600/50 text-amber-200 border border-amber-400/30',
      arrowColor: 'text-amber-400/50',
    },
    {
      id: 'zone-bedrock',
      bgClass: 'bg-slate-800',
      decorations: (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-700/30 to-slate-900/80 pointer-events-none" />
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </>
      ),
      emoji: '🪨',
      title: 'Bedrock',
      subtitle: 'Minerals, ores & geological formations',
      items: mappedLayers.bedrock,
      headerTitleClass: 'text-slate-100 drop-shadow',
      headerSubtitleClass: 'text-slate-400',
      headerBadgeClass: 'bg-slate-600/60 text-slate-300 border border-slate-500/40',
      accentClass: 'text-slate-100',
      badgeClass: 'bg-slate-600/60 text-slate-300 border border-slate-500/40',
      isLast: true,
      onBackToGlobe,
    }
  ], [mappedLayers, onBackToGlobe]);

  if (loading) {
    return (
      <div id="earth-cross-section-loading" className="absolute inset-0 z-20 flex items-center justify-center bg-gray-900 animate-fade-slide-in">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-emerald-400 font-semibold tracking-wide">Drilling down...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      id="earth-cross-section"
      className="absolute inset-0 z-20 overflow-y-auto animate-fade-slide-in"
    >
      <button
        id="btn-back-to-globe"
        onClick={onBackToGlobe}
        className="fixed top-5 left-5 z-50 flex items-center gap-2 bg-gray-900/80 hover:bg-gray-800 border border-white/20 hover:border-emerald-400/60 text-white/80 hover:text-white px-4 py-2.5 rounded-xl text-sm font-semibold backdrop-blur-md shadow-xl hover:shadow-emerald-500/20 transition-all duration-200 group"
      >
        <span className="transition-transform duration-200 group-hover:-translate-x-1 text-base">←</span>
        Back to Globe
      </button>

      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <div className="flex items-center gap-2 bg-gray-900/80 backdrop-blur-md border border-white/15 rounded-full px-5 py-2 shadow-xl">
          <span className="text-xl">{entityFlag}</span>
          <span className="text-white font-bold text-sm tracking-wide">{entityName}</span>
          <span className="text-gray-400 text-xs font-medium border-l border-white/20 pl-2 ml-1">Cross-Section</span>
        </div>
      </div>

      {ZONES.map(zone => (
        <ZoneSection key={zone.id} {...zone} />
      ))}
    </div>
  );
}

