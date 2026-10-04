import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from './skin/GameButton';
import { MASCOT } from './daily/dailyAssets';
import { usePlayTime } from '../../hooks/usePlayTime';
import { playLimitApi, type PlayLimit } from '../../services/playLimitApi';
import { playSfx } from '../../utils/uiSound';

type Props = {
  userId?: string;
  /** True while the kid is actually playing (globe or a review game). */
  active: boolean;
  /** "Take a break": back to the lobby. */
  onBreak: () => void;
};

/** Minutes of extra play after a reminder before it comes back. */
const SNOOZE_MINUTES = 5;
/** Once the daily limit is reached, the reminder returns this often (it never locks the kid out). */
const LIMIT_REPEAT_MINUTES = 3;

/**
 * Healthy play: a friendly break reminder after a while of play in a row, and a gentle
 * "that's today's play time" message once the daily limit a parent set is reached.
 */
export default function PlayTimeReminder({ userId, active, onBreak }: Props) {
  const { t } = useTranslation('wellbeing');
  const { minutesToday, sessionMinutes, resetSession } = usePlayTime(userId, active);
  const [limit, setLimit] = useState<PlayLimit | null>(null);
  const [breakAt, setBreakAt] = useState<number | null>(null);
  const [limitAt, setLimitAt] = useState<number | null>(null);
  const [open, setOpen] = useState<'break' | 'limit' | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    playLimitApi.mine().then((l) => !cancelled && setLimit(l)).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!limit || open) return;
    const daily = limit.dailyMinutes;
    let next: 'break' | 'limit' | null = null;
    if (daily !== null && minutesToday >= daily && minutesToday >= (limitAt ?? daily)) next = 'limit';
    else if (sessionMinutes >= (breakAt ?? limit.breakEveryMinutes)) next = 'break';
    if (!next) return;
    playSfx('popupOpen', 0.4);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(next);
  }, [limit, minutesToday, sessionMinutes, breakAt, limitAt, open]);

  if (!open || !limit) return null;

  const takeBreak = () => {
    setOpen(null);
    setBreakAt(null);
    if (open === 'limit') setLimitAt(minutesToday + LIMIT_REPEAT_MINUTES);
    resetSession();
    onBreak();
  };
  const fiveMore = () => {
    setOpen(null);
    setBreakAt(sessionMinutes + SNOOZE_MINUTES);
  };

  return (
    <Modal
      open
      onClose={open === 'limit' ? takeBreak : fiveMore}
      title={t(open === 'limit' ? 'limit.title' : 'break.title')}
      size="md"
      tone="game"
      footer={open === 'limit' ? (
        <GameButton color="green" onClick={takeBreak}>{t('limit.ok')}</GameButton>
      ) : (
        <>
          <GameButton color="grey" onClick={fiveMore}>{t('break.fiveMore')}</GameButton>
          <GameButton color="green" onClick={takeBreak}>{t('break.rest')}</GameButton>
        </>
      )}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <img src={MASCOT} alt="" width={110} height={136} className="h-[136px] w-[110px] shrink-0 object-contain" />
        <div className="text-center sm:text-left">
          {open === 'limit' ? (
            <>
              <p className="text-lg font-extrabold">{t('limit.lead', { minutes: limit.dailyMinutes })}</p>
              <p className="mt-2 text-sm text-[#3b3f58]">{t('limit.body')}</p>
            </>
          ) : (
            <>
              <p className="text-lg font-extrabold">{t('break.lead', { minutes: sessionMinutes })}</p>
              <ul className="mt-2 list-inside list-disc text-sm text-[#3b3f58]">
                <li>{t('break.tipEyes')}</li>
                <li>{t('break.tipStretch')}</li>
                <li>{t('break.tipWater')}</li>
              </ul>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
