import { useTranslation } from 'react-i18next';
import GameIcon from './HUD/skin/GameIcon';

export interface ProvinceProgressMarkerProps {
  provinceName: string;
  discoveredCount: number;
  totalCount: number;
  onClick: () => void;
}

/**
 * Clean cartographic province label paired with living progress-coloured borders
 * (ProvincesLayer):
 *   - Unexplored (0%):  crisp map typography only (zero cluttering white dots)
 *   - In progress:      warm golden title + sleek brass micro-pip strip underneath
 *   - Mastered (100%):  luminous emerald-ivory title + tiny Brass & Emerald Check Medallion
 */
export default function ProvinceProgressMarker({
  provinceName,
  discoveredCount,
  totalCount,
  onClick,
}: ProvinceProgressMarkerProps) {
  const { t } = useTranslation('geology');
  const safeTotal = Math.max(1, totalCount);
  const safeDiscovered = Math.max(0, Math.min(discoveredCount, safeTotal));
  const isComplete = totalCount > 0 && safeDiscovered >= safeTotal;
  const isInProgress = !isComplete && safeDiscovered > 0;
  const progressPct = Math.round((safeDiscovered / safeTotal) * 100);

  const label = isComplete
    ? t('marker.labelComplete', { name: provinceName, total: safeTotal })
    : t('marker.label', { name: provinceName, found: safeDiscovered, total: safeTotal });

  const nameColor = isComplete
    ? 'text-[#a7f3d0] group-hover:text-white'
    : isInProgress
      ? 'text-[#fef08a] group-hover:text-white'
      : 'text-[#fffdf5] group-hover:text-[#fde68a]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // Keeps a kid-friendly 44px-tall tap target while staying ultra-clean on the map.
      className="group pointer-events-auto flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80"
    >
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        {isComplete && (
          <GameIcon
            name="checked"
            size={16}
            className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]"
          />
        )}
        <span
          className={`max-w-[144px] truncate font-display text-xs font-extrabold leading-normal tracking-wide [text-shadow:0_0_4px_#000,0_0_2px_#000,0_1px_2px_#000] ${nameColor}`}
        >
          {provinceName}
        </span>
      </span>

      {/* Compact brass micro-pip gauge shown only when a province is in progress */}
      {isInProgress && (
        <span
          aria-hidden="true"
          className="inline-flex items-center gap-[2px] rounded-full border border-amber-200/55 bg-[#241305]/80 px-1 py-[2px] shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
        >
          {safeTotal <= 8 ? (
            Array.from({ length: safeTotal }).map((_, i) => (
              <span
                key={i}
                className={`block h-[4px] w-[7px] rounded-full transition-colors ${
                  i < safeDiscovered
                    ? 'bg-gradient-to-b from-[#fef08a] to-[#f59e0b] shadow-[0_0_4px_rgba(251,191,36,0.85)]'
                    : 'bg-amber-100/20'
                }`}
              />
            ))
          ) : (
            <span className="block h-[4px] w-12 overflow-hidden rounded-full bg-amber-100/20">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fef08a]"
                style={{ width: `${progressPct}%` }}
              />
            </span>
          )}
        </span>
      )}
    </button>
  );
}
