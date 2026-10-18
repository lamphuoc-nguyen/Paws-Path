import type { MouseEvent as ReactMouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import GameButton from '../HUD/skin/GameButton';
import GamePanel from '../HUD/skin/GamePanel';

/** The "province complete" pop-up, with confetti (the confetti only falls when motion is allowed). */
export default function CompleteCelebration({ provinceName, total, onClose }: { provinceName: string; total: number; onClose: () => void }) {
  const { t } = useTranslation('geology');
  return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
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
          <GamePanel
            as="div"
            role="dialog"
            aria-modal="true"
            aria-labelledby="geo-complete-title"
            title={t('complete.title')}
            headerColor="green"
            className="relative w-full max-w-sm motion-safe:animate-pop-in"
            bodyClassName="flex flex-col items-center gap-3 text-center"
            onClick={(e: ReactMouseEvent) => e.stopPropagation()}
          >
            <span aria-hidden="true" className="text-5xl">🏆</span>
            <p id="geo-complete-title" className="text-sm font-bold leading-snug text-[#2b2f45]">
              {t('complete.body', { name: provinceName, total })}
            </p>
            <GameButton color="yellow" autoFocus onClick={onClose}>
              {t('complete.close')}
            </GameButton>
          </GamePanel>
        </div>
  );
}
