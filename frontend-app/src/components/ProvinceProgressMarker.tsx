export interface ProvinceProgressMarkerProps {
  provinceName: string;
  discoveredCount: number;
  totalCount: number;
  onClick: () => void;
}

export default function ProvinceProgressMarker({
  provinceName,
  discoveredCount,
  totalCount,
  onClick,
}: ProvinceProgressMarkerProps) {
  const isComplete = totalCount > 0 && discoveredCount === totalCount;
  
  // Safe calculation for progress percent
  const safeTotal = Math.max(1, totalCount);
  const safeDiscovered = Math.max(0, Math.min(discoveredCount, totalCount));
  const progressPercent = (safeDiscovered / safeTotal) * 100;
  
  // For a circle with r=8 in a 20x20 viewBox, circumference is 2 * PI * 8 ≈ 50.265
  const circumference = 50.265;
  const strokeDasharray = `${(progressPercent / 100) * circumference} ${circumference}`;

  const ringColorClass = isComplete
    ? "stroke-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.8)]"
    : "stroke-cyan-400";

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5 cursor-pointer hover:bg-slate-800 hover:scale-105 transition-all shadow-lg pointer-events-auto"
    >
      {/* The Progress Ring (Left Side) */}
      <div className="relative w-5 h-5 flex-shrink-0 flex items-center justify-center">
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 20 20"
        >
          {/* Background Track */}
          <circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            className="stroke-slate-700/50"
            strokeWidth="2"
          />
          {/* Progress Indicator */}
          <circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            className={`${ringColorClass} transition-all duration-500 ease-out`}
            strokeWidth="2"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Content */}
        <div className="relative z-10 flex items-center justify-center pointer-events-none">
          {isComplete ? (
            <span className="text-[8px] leading-none">✅</span>
          ) : (
            <span className="text-[8px] font-bold text-white leading-none">
              {safeDiscovered}/{safeTotal}
            </span>
          )}
        </div>
      </div>

      {/* The Province Name (Right Side) */}
      <span className="text-xs font-bold text-white tracking-wide">
        {provinceName}
      </span>
    </div>
  );
}
