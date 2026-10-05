import { useTranslation } from 'react-i18next';

export interface ProvinceProgressMarkerProps {
  provinceName: string;
  discoveredCount: number;
  totalCount: number;
  onClick: () => void;
}

/** Progress ring geometry (22px badge). */
const R = 9;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * A small progress ring next to the province name, written on the map like a place label: it
 * covers much less of the map than a card, so crowded regions stay readable. The ring fills
 * yellow as things are found and turns into a green tick when the province is complete; the
 * exact count is in the tooltip and the accessible name.
 */
export default function ProvinceProgressMarker({
  provinceName,
  discoveredCount,
  totalCount,
  onClick,
}: ProvinceProgressMarkerProps) {
  const { t } = useTranslation('geology');
  const isComplete = totalCount > 0 && discoveredCount === totalCount;

  // Safe calculation for progress percent
  const safeTotal = Math.max(1, totalCount);
  const safeDiscovered = Math.max(0, Math.min(discoveredCount, totalCount));
  const progress = safeDiscovered / safeTotal;

  const label = isComplete
    ? t('marker.labelComplete', { name: provinceName, total: safeTotal })
    : t('marker.label', { name: provinceName, found: safeDiscovered, total: safeTotal });

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // The visible badge is small, but the button keeps a 44px-tall hit area.
      className="group pointer-events-auto flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80"
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
        {isComplete ? (
          <>
            <circle cx="11" cy="11" r="10" fill="#22c55e" stroke="#fff" strokeWidth="1.5" />
            <path d="M6.5 11.5l3 3 6-6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="11" cy="11" r={R} fill="#fff" stroke="#c9ccd8" strokeWidth="3" />
            {progress > 0 && (
              <circle
                cx="11"
                cy="11"
                r={R}
                fill="none"
                stroke="#f2b705"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${progress * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                transform="rotate(-90 11 11)"
                className="transition-[stroke-dasharray] duration-500 ease-out"
              />
            )}
          </>
        )}
      </svg>
      <span
        aria-hidden="true"
        className="max-w-[140px] truncate text-xs font-extrabold leading-tight text-white [text-shadow:0_0_3px_#000,0_0_2px_#000,0_1px_1px_#000] group-hover:text-[#fde68a]"
      >
        {provinceName}
      </span>
    </button>
  );
}
