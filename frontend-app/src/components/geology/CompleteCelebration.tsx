import type { MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import GameIcon from '../HUD/skin/GameIcon';
import { DRILL_POD_ASSETS } from './drillpod/drillPodAssets';

/** The "province complete" expedition plaque, with celebratory confetti when motion is enabled. */
export default function CompleteCelebration({ provinceName, total, onClose }: { provinceName: string; total: number; onClose: () => void }) {
  const { t } = useTranslation('geology');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs" onClick={onClose}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            className="geo-confetti absolute top-0 block h-3 w-2 rounded-sm"
            style={{
              left: `${(i * 37) % 100}%`,
              background: ['#fde047', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'][i % 5],
              animationDelay: `${(i % 9) * 0.18}s`,
              animationDuration: `${2.4 + (i % 5) * 0.35}s`,
            }}
          />
        ))}
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="geo-complete-title"
        className="dp-modal-card relative flex w-full max-w-sm flex-col items-center gap-3 p-6 text-center"
        onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      >
        <span aria-hidden="true" className="dp-rivet left-3 top-3" />
        <span aria-hidden="true" className="dp-rivet right-3 top-3" />
        <span aria-hidden="true" className="dp-rivet bottom-3 left-3" />
        <span aria-hidden="true" className="dp-rivet bottom-3 right-3" />

        <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-400/15 shadow-[0_0_24px_rgba(250,204,21,0.35)]">
          <img src={DRILL_POD_ASSETS.podSprite} alt="" aria-hidden="true" className="h-14 w-14 object-contain" />
          <span className="absolute -bottom-1 -right-1">
            <GameIcon name="checked" size={26} />
          </span>
        </div>

        <h3 className="font-display text-lg font-extrabold tracking-wide text-amber-200">
          {t('complete.title')}
        </h3>
        <p id="geo-complete-title" className="text-sm font-semibold leading-relaxed text-amber-50/90">
          {t('complete.body', { name: provinceName, total })}
        </p>

        <button type="button" autoFocus onClick={onClose} className="dp-portal-cta mt-1">
          {t('complete.close')}
        </button>
      </div>
    </div>
  );
}
