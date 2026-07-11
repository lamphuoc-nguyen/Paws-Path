import { useEffect, useState, memo } from 'react';

export interface PlayerHudProps {
  name: string;
  avatarSeed?: string;
  avatarUrl?: string;
  level: number;
  xp: number;
  maxXp: number;
  title?: string;
  titleEffect?: "lightning" | "fire" | "water" | "glow" | "blossom";
}

const EFFECT_CONFIG: Record<string, { gradient: string; vfxIntro: string; vfxIdle: string; introDuration: number }> = {
  lightning: {
    gradient: "from-cyan-400 via-purple-400 to-cyan-400",
    vfxIntro: "/vfx/lightning_intro.gif",
    vfxIdle: "/vfx/lightning_idling.gif",
    introDuration: 1500,
  },
  fire: {
    gradient: "from-yellow-400 via-orange-500 to-red-500",
    vfxIntro: "/vfx/fire_intro.gif",
    vfxIdle: "/vfx/fire_idling.gif",
    introDuration: 1500,
  },
  water: {
    gradient: "from-sky-300 via-teal-300 to-blue-400",
    vfxIntro: "/vfx/water_intro.gif",
    vfxIdle: "/vfx/water_idling.gif",
    introDuration: 1500,
  },
  glow: {
    gradient: "from-amber-200 via-yellow-400 to-amber-200",
    vfxIntro: "/vfx/glow_intro.gif",
    vfxIdle: "/vfx/glow_idling.gif",
    introDuration: 1500,
  },
  blossom: {
    gradient: "from-pink-300 via-white to-pink-400",
    vfxIntro: "",
    vfxIdle: "blossom",
    introDuration: 0,
  }
};

let stylesInjected = false;
const injectHudStyles = () => {
  if (typeof document === 'undefined' || stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.innerHTML = `
    /* Fire Effect */
    @keyframes phud-fire {
      0% { 
        filter: drop-shadow(0 -1px 2px rgba(253, 224, 71, 0.8)) 
                drop-shadow(0 -2px 4px rgba(249, 115, 22, 0.8)) 
                drop-shadow(0 -4px 6px rgba(239, 68, 68, 0.8)); 
        transform: translateY(0); 
      }
      100% { 
        filter: drop-shadow(0 -2px 4px rgba(253, 224, 71, 1)) 
                drop-shadow(0 -4px 8px rgba(249, 115, 22, 1)) 
                drop-shadow(0 -6px 12px rgba(239, 68, 68, 1)); 
        transform: translateY(-1px); 
      }
    }
    .phud-effect-fire {
      background: linear-gradient(to right, #fde047, #f97316, #ef4444);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: phud-fire 0.6s ease-in-out infinite alternate;
      display: inline-block;
    }

    /* Lightning Effect */
    @keyframes phud-lightning {
      0%, 94% { filter: none; -webkit-text-fill-color: #67e8f9; }
      95% { 
        filter: drop-shadow(0 0 10px #22d3ee) drop-shadow(0 0 20px #ffffff); 
        -webkit-text-fill-color: #ffffff; 
      }
      96% { filter: none; -webkit-text-fill-color: #67e8f9; }
      97% { 
        filter: drop-shadow(0 0 8px #22d3ee); 
        -webkit-text-fill-color: #ffffff; 
      }
      100% { filter: none; -webkit-text-fill-color: #67e8f9; }
    }
    .phud-effect-lightning {
      -webkit-text-fill-color: #67e8f9;
      color: #67e8f9;
      animation: phud-lightning 3s linear infinite;
      display: inline-block;
    }

    /* Water Effect (Fallback) */
    @keyframes phud-water {
      0%, 100% { filter: drop-shadow(0 0 2px rgba(125,211,252,0.8)); transform: translateY(0); }
      50% { filter: drop-shadow(0 0 5px rgba(125,211,252,1)); transform: translateY(-2px); }
    }
    .phud-effect-water {
      background: linear-gradient(to right, #7dd3fc, #2dd4bf, #38bdf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: phud-water 2s ease-in-out infinite;
      display: inline-block;
    }

    /* Glow Effect (Fallback) */
    @keyframes phud-glow {
      0%, 100% { filter: drop-shadow(0 0 4px rgba(252,211,77,0.6)); }
      50% { filter: drop-shadow(0 0 10px rgba(252,211,77,1)); }
    }
    .phud-effect-glow {
      background: linear-gradient(to right, #fde68a, #facc15, #fde68a);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: phud-glow 2.5s ease-in-out infinite;
      display: inline-block;
    }

    /* Blossom Effect */
    @keyframes phud-petal-fall {
      0% { transform: translateY(-4px); opacity: 0; }
      15% { opacity: 1; }
      80% { opacity: 1; }
      100% { transform: translateY(28px); opacity: 0; }
    }
    @keyframes phud-petal-sway {
      0% { margin-left: -4px; rotate: -10deg; }
      100% { margin-left: 4px; rotate: 10deg; }
    }
    .phud-animate-petal {
      animation-name: phud-petal-fall, phud-petal-sway;
      animation-timing-function: linear, ease-in-out;
      animation-iteration-count: infinite, infinite;
      animation-direction: normal, alternate;
      position: absolute;
      top: 0;
    }
    .phud-effect-blossom {
      background: linear-gradient(to right, #f9a8d4, #ffffff, #f472b6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline-block;
    }
  `;
  document.head.appendChild(style);
};

const BLOSSOM_PETALS = [
  { left: '5%', delay: '0s', durFall: '3.5s', durSway: '2.5s', imgNum: 1 },
  { left: '15%', delay: '2.1s', durFall: '4.2s', durSway: '3.1s', imgNum: 2 },
  { left: '25%', delay: '0.4s', durFall: '3.8s', durSway: '2.8s', imgNum: 3 },
  { left: '40%', delay: '1.2s', durFall: '4.5s', durSway: '2.2s', imgNum: 4 },
  { left: '55%', delay: '2.5s', durFall: '3.9s', durSway: '2.9s', imgNum: 5 },
  { left: '70%', delay: '0.8s', durFall: '4.1s', durSway: '3.4s', imgNum: 6 },
  { left: '80%', delay: '1.7s', durFall: '3.6s', durSway: '2.1s', imgNum: 7 },
  { left: '90%', delay: '0.2s', durFall: '4.4s', durSway: '3.0s', imgNum: 8 },
  { left: '95%', delay: '1.9s', durFall: '3.7s', durSway: '2.6s', imgNum: 9 },
];

const PlayerHud = memo(function PlayerHud({
  name,
  avatarSeed,
  avatarUrl,
  level,
  xp,
  maxXp,
  title = "Falling Blossom",
  titleEffect = "blossom",
}: PlayerHudProps) {

  const [vfxPhase, setVfxPhase] = useState<'intro' | 'idle'>('intro');

  useEffect(() => {
    injectHudStyles();
  }, []);

  const config = EFFECT_CONFIG[titleEffect] || EFFECT_CONFIG.lightning;

  useEffect(() => {
    if (config.introDuration > 0) {
      setVfxPhase('intro');
      const timer = setTimeout(() => {
        setVfxPhase('idle');
      }, config.introDuration);
      return () => clearTimeout(timer);
    } else {
      setVfxPhase('idle');
    }
  }, [titleEffect, config.introDuration]);

  const effectClass = `phud-effect-${titleEffect}`;
  const currentVfx = vfxPhase === 'intro' ? config.vfxIntro : config.vfxIdle;

  // Calculate progress
  const safeXp = Math.max(0, xp);
  const safeMaxXp = Math.max(1, maxXp);
  const progressPercent = Math.min(100, (safeXp / safeMaxXp) * 100);

  // 100.5 is approx circumference of r=16 (2 * Math.PI * 16 = 100.53)
  const ringDasharray = `${(progressPercent / 100) * 100.5} 100.5`;

  const finalAvatarUrl = avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed || name}&backgroundColor=1e293b`;

  return (
    <div
      role="group"
      aria-label={`Player HUD for ${name}, Level ${level}`}
      className="fixed top-6 left-6 z-50 bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-3 flex items-center gap-4 shadow-2xl"
    >
      {/* Avatar & Level Ring */}
      <div className="relative flex-shrink-0">
        <div className="relative w-16 h-16">
          {/* SVG Circular Progress Ring */}
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              className="stroke-slate-700/50"
              strokeWidth="2.5"
            />
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              className="stroke-cyan-400 drop-shadow-[0_0_3px_rgba(34,211,238,0.8)] transition-all duration-1000 ease-out"
              strokeWidth="2.5"
              strokeDasharray={ringDasharray}
              strokeLinecap="round"
            />
          </svg>

          {/* Avatar Image */}
          <div className="absolute inset-1.5 rounded-full overflow-hidden border-[1.5px] border-slate-800 bg-slate-800 shadow-inner">
            <img
              src={finalAvatarUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Level Badge */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/4 bg-slate-900 border-2 border-slate-800 rounded-full w-7 h-7 flex items-center justify-center shadow-lg z-10">
          <span className="text-[10px] font-black text-white leading-none">Lv.{level}</span>
        </div>
      </div>

      {/* User Details & Title */}
      <div className="flex flex-col min-w-[160px]">
        {/* Animated Title */}
        {/* CHANGED: Using w-fit and inline-flex so the container is exactly the size of the text */}
        <div className="relative w-fit inline-flex items-center justify-center min-h-[32px] overflow-visible mb-0.5">

          {currentVfx === 'blossom' ? (
            <div className="absolute -inset-x-4 -top-1 -bottom-2 overflow-hidden pointer-events-none z-0 mix-blend-screen">
              {BLOSSOM_PETALS.map((petal, i) => (
                <img
                  key={i}
                  // Dynamically inject the file number based on the array
                  src={`/vfx/blossom-${petal.imgNum}.png`}
                  alt=""
                  className="phud-animate-petal w-3 h-3 object-contain opacity-80 drop-shadow-sm"
                  style={{
                    left: petal.left,
                    // Uses two distinct durations for falling vs swaying to look organic
                    animationDuration: `${petal.durFall}, ${petal.durSway}`,
                    animationDelay: `${petal.delay}, ${petal.delay}`
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>
          ) : (
            <img
              src={currentVfx}
              alt="vfx aura"
              className={`w-[250%] h-[250%] max-w-none object-contain absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-screen pointer-events-none z-0 transition-opacity duration-500 ${vfxPhase === 'intro' ? 'opacity-100' : 'opacity-80'}`}
              aria-hidden="true"
            />
          )}

          {/* Added px-1 here instead of the parent so the text box remains tight */}
          <span className={`${effectClass} px-1 font-extrabold text-[11px] uppercase tracking-widest relative z-10 transition-opacity duration-700 ease-in ${vfxPhase === 'intro' ? 'opacity-0' : 'opacity-100'}`}>
            {title}
          </span>

        </div>

        {/* Name */}
        <h2 className="text-white font-medium text-sm tracking-wide shadow-sm">{name}</h2>

        {/* XP Bar */}
        <div className="mt-2.5 w-full">
          <div className="flex justify-between items-end mb-1.5">
            <span className="text-[9px] text-slate-400 font-bold tracking-widest uppercase">Experience</span>
            <span className="text-[9px] text-cyan-200 font-mono font-medium">{safeXp} / {safeMaxXp} XP</span>
          </div>
          <div className="h-1.5 w-full bg-slate-950/80 rounded-full overflow-hidden shadow-inner border border-slate-700/50">
            {/* Animated Glow Progress */}
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)] relative overflow-hidden transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            >
              {/* Shine effect overlay */}
              <div className="absolute top-0 left-0 h-full w-full bg-gradient-to-b from-white/30 to-transparent"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
});

export default PlayerHud;
