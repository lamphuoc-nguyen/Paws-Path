import { useTranslation } from 'react-i18next';

import GameButton from '../HUD/skin/GameButton';
import GamePanel from '../HUD/skin/GamePanel';
import GameIcon from '../HUD/skin/GameIcon';
import type { GameEvent } from '../../services/eventApi';

/** Lobby card for the current event: days left, missions done, and how many rewards wait. */
export default function EventCard({ event, onOpen, className = '' }: { event: GameEvent; onOpen: () => void; className?: string }) {
  const { t } = useTranslation('event');
  const done = event.missions.filter((m) => m.claimed).length;
  const ready = event.missions.filter((m) => !m.claimed && m.progress >= m.target).length + (event.prize.claimable ? 1 : 0);

  return (
    <GamePanel as="aside" data-tour="event" title={t(`${event.code}.title`)} headerColor="red" className={className} bodyClassName="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <GameIcon name={event.prize.claimed ? 'trophy' : 'gift'} size={44} />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-black leading-tight">
            {event.running ? t('daysLeft', { count: event.daysLeft }) : t('endedShort')}
          </p>
          <p className="text-xs font-semibold text-[#4a4f68]">
            {event.prize.claimed ? t('prize.claimedShort') : t('missionsDone', { done, total: event.missions.length })}
          </p>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label={t('missions')}
        aria-valuemin={0}
        aria-valuemax={event.missions.length}
        aria-valuenow={done}
        className="h-2.5 overflow-hidden rounded-full bg-[#d4d7e2]"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-[#dc2626] to-[#f59e0b]" style={{ width: `${(done / event.missions.length) * 100}%` }} />
      </div>
      <GameButton color={ready > 0 ? 'green' : 'yellow'} className="relative w-full" onClick={onOpen}>
        {ready > 0 ? t('cardReady', { count: ready }) : t('cardOpen')}
      </GameButton>
    </GamePanel>
  );
}
