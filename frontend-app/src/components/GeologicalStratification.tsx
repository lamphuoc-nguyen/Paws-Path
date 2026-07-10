import { useState, useEffect, useMemo, memo } from 'react';
import { useProvinceGeoData } from '../hooks/useProvinceGeoData';

// ─── Surface Life Overlay (Flora + Fauna) ──────────────────────────────────────

interface SurfaceLifeOverlayProps {
  lifeList: any[];
  onLifeClick: (item: any) => void;
}

const SurfaceLifeOverlay = memo(function SurfaceLifeOverlay({ lifeList, onLifeClick }: SurfaceLifeOverlayProps) {
  if (!lifeList || lifeList.length === 0) return null;

  return (
    <div className="w-full flex items-end justify-around px-4 sm:px-12 pointer-events-none z-30">
      {lifeList.map((item: any, i: number) => {
        const isFlora = item.species.type === 'FLORA';
        
        return (
          <div
            key={item.id || i}
            className="relative group cursor-pointer pointer-events-auto translate-y-2 sm:translate-y-4 flex flex-col items-center justify-end h-full"
            style={{ 
              // Only apply the floating animation to plants. Animals stay grounded.
              animation: isFlora ? `geo-float ${3 + (i % 2)}s ease-in-out infinite ${i * 0.2}s` : 'none' 
            }}
            onClick={(e) => {
              e.stopPropagation();
              onLifeClick(item);
            }}
          >
            {/* Hover Name Tag */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
              <div className="bg-slate-900/90 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-md border border-emerald-500/30 backdrop-blur-sm shadow-lg">
                {item.species.name}
              </div>
            </div>
            
            {/* Ecosystem Image (Supports .png, .jpg, and .gif) */}
            {item.species.iconUrl ? (
              <img 
                src={item.species.iconUrl} 
                alt={item.species.name}
                className={`
                  object-contain filter drop-shadow-lg transition-transform duration-200 
                  group-hover:scale-110 group-hover:drop-shadow-[0_0_12px_rgba(134,239,172,0.8)]
                  ${isFlora 
                    ? 'w-40 h-40 md:w-56 md:h-56' // Flora: Big (Increased size)
                    : 'w-12 h-12 md:w-16 md:h-16 mb-2'  // Fauna: Small, slightly lifted so feet match root depth
                  }
                `}
                draggable={false}
              />
            ) : (
              <span className={`${isFlora ? 'text-5xl md:text-7xl' : 'text-3xl md:text-4xl'} filter drop-shadow-md`}>
                {isFlora ? '🌿' : '🐄'}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
});

// ─── Ore Ground Overlay ───────────────────────────────────────────────────────

interface OreGroundOverlayProps {
  minerals: any[];
  onOreClick: (ore: any) => void;
}

const OreGroundOverlay = memo(function OreGroundOverlay({ minerals, onOreClick }: OreGroundOverlayProps) {
  const positions = useMemo(() => {
    return minerals.map((item) => {
      const seed = (item.id || '').split('').reduce((acc: number, c: string) => acc + c.charCodeAt(0), 0);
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
    <div className="absolute inset-0 pointer-events-none z-20">
      {minerals.map((item: any, i: number) => {
        const pos = positions[i];
        return (
          <div
            key={item.id || i}
            className="absolute group cursor-pointer pointer-events-auto"
            style={{
              top: `${pos.top}%`,
              left: `${pos.left}%`,
              transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onOreClick(item);
            }}
          >
            <div className="absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
              <div className="bg-slate-900/90 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-md border border-amber-500/30 backdrop-blur-sm shadow-lg">
                {item.species.name}
              </div>
            </div>

            {item.species.iconUrl ? (
              <img
                src={item.species.iconUrl}
                alt={item.species.name}
                style={{ width: pos.size, height: pos.size }}
                className="object-contain filter drop-shadow-lg transition-transform duration-200 group-hover:scale-110 group-hover:drop-shadow-[0_0_12px_rgba(251,191,36,0.7)]"
                draggable={false}
              />
            ) : (
              <span className="text-3xl filter drop-shadow-md transition-transform duration-200 group-hover:scale-110">💎</span>
            )}
          </div>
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
}

export default function GeologicalStratification({
  provinceSlug,
  provinceName,
  countryFlag,
  onBack,
}: GeologicalStratificationProps) {
  const { data, loading } = useProvinceGeoData(provinceSlug);

  const [selectedCrop, setSelectedCrop] = useState<any | null>(null);

  const surfaceFlora = useMemo(() => data?.species?.filter((s: any) => s.species.type === 'FLORA') || [], [data?.species]);
  const surfaceFauna = useMemo(() => data?.species?.filter((s: any) => s.species.type === 'FAUNA') || [], [data?.species]);
  const surfaceLife = useMemo(() => [...surfaceFlora, ...surfaceFauna].sort(() => Math.random() - 0.5), [surfaceFlora, surfaceFauna]);

  const groundMinerals = useMemo(() => data?.species?.filter((s: any) => s.species.type === 'MINERAL') || [], [data?.species]);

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

  return (
    <div
      id="geological-stratification"
      className="absolute inset-0 z-20 flex flex-col overflow-y-auto"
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
        /* Hide scrollbar chrome but keep scrolling functional */
        #geological-stratification::-webkit-scrollbar { width: 6px; }
        #geological-stratification::-webkit-scrollbar-track { background: transparent; }
        #geological-stratification::-webkit-scrollbar-thumb { background: rgba(134,239,172,0.25); border-radius: 3px; }
      `}</style>

      {/* ── Sticky Top HUD ── */}
      <div
        className="sticky top-0 shrink-0 flex items-center justify-between px-5 py-3 gap-4 z-30"
        style={{
          background: 'rgba(8,12,20,0.92)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Back button */}
        <button
          id="btn-back-from-stratigraphy"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 group"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(203,213,225,0.85)',
          }}
        >
          <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
          Province Details
        </button>

        {/* Center badge */}
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
          <span className="text-xl">{countryFlag}</span>
          <span className="text-white font-bold text-sm tracking-wide">{provinceName}</span>
          <div className="h-4 w-px mx-1" style={{ background: 'rgba(255,255,255,0.15)' }} />
          <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(134,239,172,0.8)' }}>
            Geological Cross-Section
          </span>
        </div>

        {/* Depth ruler legend */}
        <div className="flex items-center gap-2">
          <div className="w-px h-5" style={{ background: 'linear-gradient(to bottom, rgba(134,239,172,0.6), rgba(148,163,184,0.3))' }} />
          <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'rgba(148,163,184,0.6)' }}>
            Surface → Deep
          </span>
        </div>
      </div>

      {/* ── Scrollable Cross-Section Content ── */}
      <div className="flex-1 w-full overflow-y-auto bg-[#0a1628] custom-scrollbar">

        {/* 1. Sky & Crops (The space above the ground) */}
        <div
          className="w-full h-[420px] relative flex items-end justify-center pb-2 bg-[length:100%_100%] bg-bottom bg-no-repeat" style={{
            backgroundImage: 'url("/images/geology/background.png")',
            imageRendering: 'pixelated', // Keeps pixel art crisp on large screens
            zIndex: 10,
          }}
        >
          {/* Interactive crops and fauna sit at the bottom edge of this container */}
          <SurfaceLifeOverlay lifeList={surfaceLife} onLifeClick={setSelectedCrop} />
        </div>

        {/* 2. The Seamless Soil Image with Hitboxes */}
        <div className="relative w-full" style={{ zIndex: 0, marginTop: '-6%' }}>

          {/* The Single Master Image */}
          <img
            src="/images/geology/stratification.png"
            alt="Geological Layers"
            className="w-full h-auto block"
            draggable={false}
          />

          {/* ── Ore deposits scattered across Parent Material + Bedrock ── */}
          <OreGroundOverlay minerals={groundMinerals} onOreClick={setSelectedCrop} />

          {/* ── The Invisible Hitbox Overlays ── */}

          {/* Topsoil */}
          <div
            className="absolute top-[15%] left-0 w-full h-[15%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={() => setSelectedCrop({
              species: { name: 'Topsoil Horizon (A)', description: 'Dark, nutrient-rich earth mixed with minerals and organic matter. Prime zone for roots.' }
            })}
          />

          {/* Subsoil */}
          <div
            className="absolute top-[30%] left-0 w-full h-[25%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={() => setSelectedCrop({
              species: { name: 'Subsoil Horizon (B)', description: 'Denser layer where leached minerals like iron and clay accumulate.' }
            })}
          />

          {/* Parent Material */}
          <div
            className="absolute top-[55%] left-0 w-full h-[30%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={() => setSelectedCrop({
              species: { name: 'Parent Material (C)', description: 'Partially weathered rock chunks lying right above the solid bedrock.' }
            })}
          />

          {/* Bedrock */}
          <div
            className="absolute top-[85%] left-0 w-full h-[15%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={() => setSelectedCrop({
              species: { name: 'Bedrock (R)', description: 'Solid, unweathered rock at the base of the geological profile.' }
            })}
          />

        </div>

      </div>

      {/* ── Loading Overlay — fixed so it covers the viewport at any scroll pos ── */}
      {loading && (
        <div className="fixed inset-0 flex items-center justify-center z-40" style={{ background: 'rgba(8,12,20,0.7)', backdropFilter: 'blur(4px)' }}>
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin" />
            <p className="text-sm font-semibold text-emerald-400 animate-pulse">
              Reading geological data…
            </p>
          </div>
        </div>
      )}

      {/* ── Crop Detail Modal — fixed so it covers the viewport at any scroll pos ── */}
      {selectedCrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-800/50 border border-emerald-500/20 flex items-center justify-center p-2 shrink-0">
                  {selectedCrop.species.iconUrl ? (
                    <img
                      src={selectedCrop.species.iconUrl}
                      alt={selectedCrop.species.name}
                      className="w-full h-full object-contain filter drop-shadow-md"
                    />
                  ) : (
                    <span className="text-4xl">{selectedCrop.species.type === 'FAUNA' ? '🐄' : '🌿'}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{selectedCrop.species.name}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {selectedCrop.species.type === 'FAUNA' ? 'Surface Fauna' : 'Surface Flora'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCrop(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="text-sm text-slate-300 leading-relaxed max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {selectedCrop.regionalDescription && (
                <div className="mb-2">
                  <span className="inline-block px-2 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] uppercase font-black tracking-wider rounded border border-purple-500/30">
                    📍 Local Fact
                  </span>
                </div>
              )}
              <p>
                {selectedCrop.regionalDescription || selectedCrop.species.description || `A naturally occurring surface ${selectedCrop.species.type?.toLowerCase() || 'lifeform'} in this region.`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

