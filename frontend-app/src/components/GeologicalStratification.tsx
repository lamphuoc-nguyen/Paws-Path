import { useState, useEffect, useMemo, memo } from 'react';
import { useProvinceGeoData } from '../hooks/useProvinceGeoData';

// ─── Surface Life Overlay (Flora + Fauna) ──────────────────────────────────────

interface SurfaceLifeOverlayProps {
  lifeList: any[];
  discoveredItems: Set<string>;
  onLifeClick: (item: any, e: React.MouseEvent) => void;
}

const SurfaceLifeOverlay = memo(function SurfaceLifeOverlay({ lifeList, discoveredItems, onLifeClick }: SurfaceLifeOverlayProps) {
  if (!lifeList || lifeList.length === 0) return null;

  return (
    <div className="w-full flex items-end justify-around px-4 sm:px-12 pointer-events-none z-30">
      {lifeList.map((item: any, i: number) => {
        const isDiscovered = discoveredItems.has(item.id || item.species?.name);
        const isFlora = item.species.type === 'FLORA';

        return (
          <div
            key={item.id || i}
            className="relative group cursor-pointer pointer-events-auto translate-y-2 sm:translate-y-4 flex flex-col items-center justify-end h-full hover:scale-110 transition-transform"
            style={{
              // Only apply the floating animation to plants. Animals stay grounded.
              animation: isFlora ? `geo-float ${3 + (i % 2)}s ease-in-out infinite ${i * 0.2}s` : 'none'
            }}
            onClick={(e) => {
              e.stopPropagation();
              onLifeClick(item, e);
            }}
          >
            {/* Hover Name Tag */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
              <div className="bg-slate-900/90 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-md border border-emerald-500/30 backdrop-blur-sm shadow-lg">
                {item.species.name}
              </div>
            </div>

            {/* Ecosystem Image */}
            <div className="relative">
              {item.species.iconUrl ? (
                <img
                  src={item.species.iconUrl}
                  alt={item.species.name}
                  className={`
                    object-contain filter transition-transform duration-200 
                    ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(134,239,172,0.8)]'}
                    ${isFlora
                      ? 'w-40 h-40 md:w-56 md:h-56' 
                      : 'w-12 h-12 md:w-16 md:h-16 mb-2' 
                    }
                  `}
                  draggable={false}
                />
              ) : (
                <span className={`${isFlora ? 'text-5xl md:text-7xl' : 'text-3xl md:text-4xl'} filter ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}>
                  {isFlora ? '🌿' : '🐄'}
                </span>
              )}
              {isDiscovered && (
                <div className="absolute -top-2 -right-2 bg-emerald-500 rounded-full w-6 h-6 flex items-center justify-center text-white text-[10px] font-bold border-2 border-slate-900 z-10 shadow-[0_0_8px_rgba(52,211,153,0.8)]">
                  ✓
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

// ─── Ore Ground Overlay ───────────────────────────────────────────────────────

interface OreGroundOverlayProps {
  minerals: any[];
  discoveredItems: Set<string>;
  onOreClick: (ore: any, e: React.MouseEvent) => void;
}

const OreGroundOverlay = memo(function OreGroundOverlay({ minerals, discoveredItems, onOreClick }: OreGroundOverlayProps) {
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
        const isDiscovered = discoveredItems.has(item.id || item.species?.name);

        return (
          <div
            key={item.id || i}
            className="absolute group cursor-pointer pointer-events-auto hover:scale-110 transition-transform"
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
            <div className="absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
              <div className="bg-slate-900/90 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-md border border-amber-500/30 backdrop-blur-sm shadow-lg">
                {item.species.name}
              </div>
            </div>

            <div className="relative">
              {item.species.iconUrl ? (
                <img
                  src={item.species.iconUrl}
                  alt={item.species.name}
                  style={{ width: pos.size, height: pos.size }}
                  className={`object-contain filter transition-transform duration-200 ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-lg group-hover:drop-shadow-[0_0_12px_rgba(251,191,36,0.7)]'}`}
                  draggable={false}
                />
              ) : (
                <span className={`text-3xl filter transition-transform duration-200 ${isDiscovered ? 'drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}>💎</span>
              )}
              {isDiscovered && (
                <div className="absolute -top-2 -right-2 bg-emerald-500 rounded-full w-5 h-5 flex items-center justify-center text-white text-[9px] font-bold border-2 border-slate-900 z-10 shadow-[0_0_8px_rgba(52,211,153,0.8)]">
                  ✓
                </div>
              )}
            </div>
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
  onInteract?: (itemId: string) => Promise<void>;
}

export default function GeologicalStratification({
  provinceSlug,
  provinceName,
  countryFlag,
  onBack,
  onInteract,
}: GeologicalStratificationProps) {
  const { data, loading } = useProvinceGeoData(provinceSlug);

  const [selectedCrop, setSelectedCrop] = useState<any | null>(null);
  const [discoveredItems, setDiscoveredItems] = useState<Set<string>>(new Set());

  const [xpPopups, setXpPopups] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const handleItemClick = async (item: any, e?: React.MouseEvent) => {
    setSelectedCrop(item);
    const itemId = item.id || item.species?.name;
    if (itemId && !discoveredItems.has(itemId)) {
      setDiscoveredItems(prev => new Set(prev).add(itemId));
      
      if (onInteract) {
        try {
          await onInteract(itemId);
          
          if (e) {
            const newPopup = { id: Date.now(), x: e.clientX, y: e.clientY };
            setXpPopups(prev => [...prev, newPopup]);
            setTimeout(() => {
              setXpPopups(prev => prev.filter(p => p.id !== newPopup.id));
            }, 1500);
          }
        } catch (error) {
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

      {/* ── XP Popups ── */}
      {xpPopups.map((popup) => (
        <div
          key={popup.id}
          className="fixed pointer-events-none z-[100] text-amber-400 font-black text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          style={{
            left: popup.x,
            top: popup.y,
            transform: 'translate(-50%, -100%)',
            animation: 'phud-xp-float 1.5s ease-out forwards',
          }}
        >
          +15 XP
        </div>
      ))}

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
          <SurfaceLifeOverlay lifeList={surfaceLife} discoveredItems={discoveredItems} onLifeClick={handleItemClick} />
        </div>

        {/* 2. The Seamless Soil Image with Hitboxes */}
        <div className="relative w-full" style={{ zIndex: 0, marginTop: '-6%' }}>

          {/* The Single Master Image */}
          <img
            src="/images/geology/stratification.webp"
            alt="Geological Layers"
            className="w-full h-auto block"
            draggable={false}
          />

          {/* ── Ore deposits scattered across Parent Material + Bedrock ── */}
          <OreGroundOverlay minerals={groundMinerals} discoveredItems={discoveredItems} onOreClick={handleItemClick} />

          {/* ── The Invisible Hitbox Overlays ── */}

          {/* Topsoil */}
          <div
            className="absolute top-[15%] left-0 w-full h-[15%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={(e) => handleItemClick({
              species: { name: 'Topsoil Horizon (A)', description: 'Dark, nutrient-rich earth mixed with minerals and organic matter. Prime zone for roots.' }
            }, e)}
          />

          {/* Subsoil */}
          <div
            className="absolute top-[30%] left-0 w-full h-[25%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={(e) => handleItemClick({
              species: { name: 'Subsoil Horizon (B)', description: 'Denser layer where leached minerals like iron and clay accumulate.' }
            }, e)}
          />

          {/* Parent Material */}
          <div
            className="absolute top-[55%] left-0 w-full h-[30%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={(e) => handleItemClick({
              species: { name: 'Parent Material (C)', description: 'Partially weathered rock chunks lying right above the solid bedrock.' }
            }, e)}
          />

          {/* Bedrock */}
          <div
            className="absolute top-[85%] left-0 w-full h-[15%] z-10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={(e) => handleItemClick({
              species: { name: 'Bedrock (R)', description: 'Solid, unweathered rock at the base of the geological profile.' }
            }, e)}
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

