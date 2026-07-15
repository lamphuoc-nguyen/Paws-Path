import type { ProgressResponse } from '../../services/progressApi';

interface PlayerHudProgressBarProps {
  progressData: ProgressResponse;
}

export default function PlayerHudProgressBar({ progressData }: PlayerHudProgressBarProps) {
  const {
    currentLevel,
    totalXp,
    xpRequiredForCurrentLevel,
    xpRequiredForNextLevel,
  } = progressData;

  // The backend returns -1 if the player has hit the maximum level cap
  const isMaxLevel = xpRequiredForNextLevel === -1;

  let progressPercentage = 100;
  let currentTierXp = 0;
  let nextTierXp = 0;

  if (!isMaxLevel) {
    currentTierXp = totalXp - xpRequiredForCurrentLevel;
    nextTierXp = xpRequiredForNextLevel - xpRequiredForCurrentLevel;
    
    // Bounds check to ensure rendering stays between 0 and 100 percent
    const rawPercentage = (currentTierXp / nextTierXp) * 100;
    progressPercentage = Math.min(Math.max(rawPercentage, 0), 100);
  }

  return (
    <div className="flex items-center gap-4 w-full">

      {/* ── Progress Track ── */}
      <div className="flex-1 flex flex-col justify-center gap-1.5">
        
        {/* Text Headers */}
        <div className="flex justify-between items-end px-0.5">
          <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">
            Level {currentLevel}
          </span>
          <span className="text-[10px] font-mono font-bold text-amber-400 tracking-widest drop-shadow-sm">
            {isMaxLevel ? 'MAX LEVEL' : `${currentTierXp} / ${nextTierXp} XP`}
          </span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="relative h-2.5 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-white/5">
          
          {/* Animated Fill Bar */}
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          >
            {/* Glossy top highlight inside the bar */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/30 rounded-t-full"></div>
          </div>

        </div>
      </div>

    </div>
  );
}
