import { useEffect, useState, memo } from 'react';
import { useTranslation } from 'react-i18next';
import PlayerHudProgressBar from './HUD/PlayerHudProgressBar';
import PixelFrame from './HUD/pixel/PixelFrame';
import { PIXEL_SPRITES } from './HUD/pixel/pixelSkin';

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
  const { t } = useTranslation('game');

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

  const finalAvatarUrl = avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed || name}&backgroundColor=1e293b`;

  return (
    <PixelFrame
      skin="panel"
      role="group"
      aria-label={t('hud.aria', { name, level })}
      className="fixed left-3 top-3 z-50 flex items-center gap-3 pr-1 drop-shadow-[0_6px_0_rgba(27,21,48,0.45)] sm:left-6 sm:top-6"
    >
      {/* Portrait: avatar inside a gem-cornered frame, level badge pinned below */}
      <div className="relative shrink-0">
        <PixelFrame skin="portrait" className="h-[76px] w-[76px] bg-[#1e2647]">
          <img src={finalAvatarUrl} alt="" className="h-full w-full object-cover" />
        </PixelFrame>

        <div className="absolute -bottom-3 left-1/2 flex h-[34px] w-[34px] -translate-x-1/2 items-center justify-center">
          <img
            src={PIXEL_SPRITES.badge.src}
            alt=""
            aria-hidden="true"
            width={PIXEL_SPRITES.badge.width * 2}
            height={PIXEL_SPRITES.badge.height * 2}
            className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
          />
          {progressPercent > 90 && (
            <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping bg-[#ffe28a]" />
          )}
          <span className="relative font-pixel text-base font-bold leading-none text-[#1b1530]">{level}</span>
        </div>
      </div>

      {/* Title ribbon, name and XP */}
      <div className="flex min-w-[180px] flex-col gap-1.5">
        <PixelFrame skin="ribbon" className="relative inline-flex h-6 w-fit items-center self-start">
          {currentVfx === 'blossom' ? (
            <div className="pointer-events-none absolute -inset-x-4 -bottom-2 -top-1 z-0 overflow-hidden mix-blend-screen">
              {BLOSSOM_PETALS.map((petal, i) => (
                <img
                  key={i}
                  src={`/vfx/blossom-${petal.imgNum}.png`}
                  alt=""
                  className="phud-animate-petal h-3 w-3 object-contain opacity-80 drop-shadow-sm"
                  style={{
                    left: petal.left,
                    // Two durations (fall vs sway) so the motion looks organic
                    animationDuration: `${petal.durFall}, ${petal.durSway}`,
                    animationDelay: `${petal.delay}, ${petal.delay}`,
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>
          ) : (
            <img
              src={currentVfx}
              alt=""
              className={`pointer-events-none absolute left-1/2 top-1/2 z-0 h-[250%] w-[250%] max-w-none -translate-x-1/2 -translate-y-1/2 object-contain mix-blend-screen transition-opacity duration-500 ${vfxPhase === 'intro' ? 'opacity-100' : 'opacity-80'}`}
              aria-hidden="true"
            />
          )}
          <span
            className={`${effectClass} relative z-10 whitespace-nowrap px-1 text-[11px] font-extrabold uppercase tracking-widest transition-opacity duration-700 ease-in ${vfxPhase === 'intro' ? 'opacity-0' : 'opacity-100'}`}
          >
            {title}
          </span>
        </PixelFrame>

        <h2 className="max-w-[220px] truncate text-sm font-bold tracking-wide text-white [text-shadow:1px_1px_0_#1b1530]">
          {name}
        </h2>

        <PlayerHudProgressBar
          progressData={{
            currentLevel: level,
            totalXp: safeXp,
            xpRequiredForCurrentLevel: 0,
            xpRequiredForNextLevel: safeMaxXp,
          }}
        />
      </div>
    </PixelFrame>
  );
});

export default PlayerHud;
