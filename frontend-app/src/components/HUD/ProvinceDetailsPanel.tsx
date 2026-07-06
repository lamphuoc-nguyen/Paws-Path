import { useGeography } from '../../hooks/useGeography';

interface GeoStatistic {
  population: number;
  gdp: number;
}

interface GeoMineral {
  id: string;
  mineral: {
    name: string;
  };
}

interface GeoSpecies {
  id: string;
  species: {
    name: string;
    description: string;
    type: 'FLORA' | 'FAUNA';
  };
}

interface GeographyData {
  statistics?: GeoStatistic[];
  minerals?: GeoMineral[];
  species?: GeoSpecies[];
  climates?: any[]; // keeping existing climate for fallback
}

interface ProvinceDetailsPanelProps {
  provinceSlug: string | null;
  onClose: () => void;
}

export default function ProvinceDetailsPanel({ provinceSlug, onClose }: ProvinceDetailsPanelProps) {
  const { data, loading, error } = useGeography('PROVINCE', provinceSlug);

  if (!provinceSlug) return null;

  const provinceName = provinceSlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  // Cast data to our expected interface using unknown to bypass strict type overlap checking
  const geoData = data as unknown as GeographyData | null;

  return (
    <div className="absolute top-24 right-5 w-80 z-30 animate-fade-in">
      <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">

        {/* Cover Image */}
        <div className="h-32 w-full relative shrink-0 bg-slate-800">
          <img
            src="https://images.unsplash.com/photo-1506744626753-140733630f46?auto=format&fit=crop&w=400&q=80"
            alt={provinceName}
            className="w-full h-full object-cover opacity-80"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/50 hover:bg-black/80 text-white rounded-full w-7 h-7 flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            ✕
          </button>
          <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-900/90 to-transparent p-4 pt-8">
            <h2 className="text-white text-xl font-extrabold tracking-tight drop-shadow-md">{provinceName}</h2>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
              <p className="text-sm text-slate-400 animate-pulse">Loading province data...</p>
            </div>
          ) : error ? (
            <p className="text-red-400 text-sm font-medium">{error}</p>
          ) : (
            <>
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-xl p-3 border border-white/5 flex flex-col">
                  <span className="text-lg mb-1">👥</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Population</span>
                  <span className="text-sm font-bold text-emerald-300">
                    {geoData?.statistics?.[0]?.population ? geoData.statistics[0].population.toLocaleString() : 'N/A'}
                  </span>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/5 flex flex-col">
                  <span className="text-lg mb-1">💰</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">GDP</span>
                  <span className="text-sm font-bold text-amber-300">
                    {geoData?.statistics?.[0]?.gdp ? `$${geoData.statistics[0].gdp}B` : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Resources & Agriculture Tags */}
              {geoData?.minerals && geoData.minerals.length > 0 && (
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-2 font-semibold">Resources & Agriculture</p>
                  <div className="flex flex-wrap gap-2">
                    {geoData.minerals.map((m) => (
                      <span key={m.id} className="px-2 py-1 bg-emerald-900/40 text-emerald-200 border border-emerald-700/50 rounded-md text-xs whitespace-nowrap">
                        {m.mineral.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Flora & Fauna */}
              {geoData?.species && geoData.species.length > 0 && (
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-2 font-semibold">Native Flora & Fauna</p>
                  <div className="flex flex-col gap-2">
                    {geoData.species.map((s) => (
                      <div key={s.id} className="flex items-start gap-2 bg-black/20 p-2 rounded-lg">
                        <span className="text-sm shrink-0">
                          {s.species.type === 'FLORA' ? '🌿' : '🐾'}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-slate-200">{s.species.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{s.species.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

