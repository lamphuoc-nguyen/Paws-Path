import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel from '../../HUD/skin/GamePanel';
import GameButton from '../../HUD/skin/GameButton';
import GameIcon from '../../HUD/skin/GameIcon';
import type { MapAsk } from '../../../hooks/useLearn';
import { RichText } from '../RichText';
import PlateLegend from './PlateLegend';

export type AskResult = 'open' | 'right' | 'wrong';

type Props = {
  ask: MapAsk;
  result: AskResult;
  /** Go back to the lesson's quick check. */
  onBack: () => void;
};

/** The question at the top of the globe while the player answers it by tapping the right place. */
export default function MapAskBanner({ ask, result, onBack }: Props) {
  const { t } = useTranslation('learn');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onBack();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[66] flex justify-center p-2 pt-16 sm:p-4 sm:pt-16">
      <GamePanel
        title={t('globe.askTitle')}
        headerColor="yellow"
        className="pointer-events-auto w-full max-w-lg shadow-[0_8px_24px_rgba(0,0,0,0.45)] motion-safe:animate-pop-in"
        bodyClassName="flex flex-col gap-2"
      >
        <p className="font-display text-base font-extrabold leading-snug">
          <RichText text={t(`${ask.base}.prompt`)} />
        </p>
        <p role="status" className={`flex items-start gap-2 text-sm leading-snug ${result === 'wrong' ? 'font-bold text-[#b45309]' : ''}`}>
          {result !== 'open' && <GameIcon name={result === 'right' ? 'checked' : 'crossed'} size={20} className="mt-0.5" />}
          <span>
            {result === 'open' && t('globe.askHint')}
            {result === 'wrong' && t('globe.askWrong')}
            {result === 'right' && (
              <>
                <span className="font-black">{t('check.right')} </span>
                {t(`${ask.base}.explain`)}
              </>
            )}
          </span>
        </p>
        {ask.question.layer === 'plates' && <PlateLegend />}
        <GameButton color={result === 'right' ? 'green' : 'grey'} size="sm" className="self-end" onClick={onBack}>
          {t('globe.backToLesson')}
        </GameButton>
      </GamePanel>
    </div>
  );
}
