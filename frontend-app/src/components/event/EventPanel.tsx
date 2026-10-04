import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import { GameWell } from '../HUD/skin/GamePanel';
import type { GameIconName } from '../HUD/skin/gameIcons';
import AvatarFrame from '../shop/AvatarFrame';
import type { EventMission, EventMissionCode, GameEvent } from '../../services/eventApi';
import type { FrameCode } from '../../services/shopApi';

const MISSION_ICONS: Record<EventMissionCode, GameIconName> = {
  EXPLORE_PROVINCES: 'planet',
  DISCOVER: 'magnifier',
  STAMP_LANDMARKS: 'pin',
  FIND_WONDER: 'star',
  MEMORY_TRIP: 'target',
  MEMORY_QUIZ: 'book',
};

/** Where a mission's "Go" button takes the player. */
type MissionGo = 'play' | 'review' | 'quiz';
const MISSION_GO: Record<EventMissionCode, MissionGo> = {
  EXPLORE_PROVINCES: 'play',
  DISCOVER: 'play',
  STAMP_LANDMARKS: 'play',
  FIND_WONDER: 'play',
  MEMORY_TRIP: 'review',
  MEMORY_QUIZ: 'quiz',
};

/** "4 October" in the player's language, from a YYYY-MM-DD Vietnam day. */
function eventDay(date: string, lang: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(lang, { day: 'numeric', month: 'long' });
}

function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2.5 overflow-hidden rounded-full bg-[#d4d7e2]"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#86efac] transition-[width] duration-500"
        style={{ width: `${max ? (value / max) * 100 : 0}%` }}
      />
    </div>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  event: GameEvent;
  /** Code being claimed (a mission or "PRIZE"), for the button spinner. */
  claiming: string | null;
  onClaim: (code: EventMission['code'] | 'PRIZE') => void;
  /** Leaves for the place a mission is done; missions without a handler show no "Go" button. */
  onGo: Partial<Record<MissionGo, () => void>>;
  avatarSrc: string;
};

/**
 * The Grand Opening event: geography missions counted from what the player does during the
 * event, each paying XP and Paw Coins, and an exclusive frame for finishing them all.
 */
export default function EventPanel({ open, onClose, event, claiming, onClaim, onGo, avatarSrc }: Props) {
  const { t, i18n } = useTranslation('event');
  const lang = i18n.language;
  const done = event.missions.filter((m) => m.claimed).length;
  const prizeFrame = event.prize.itemCode as FrameCode;

  return (
    <Modal open={open} onClose={onClose} title={t(`${event.code}.title`)} size="lg" tone="game">
      <div className="flex flex-col gap-3 text-[#2b2f45]">
        <div className="flex items-start gap-3 rounded-xl bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#c2410c] px-3 py-3 text-white shadow-inner">
          <GameIcon name="gift" size={48} className="motion-safe:animate-pop-in" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">{t(`${event.code}.lead`)}</p>
            <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 text-xs font-black">
              <span className="rounded-full bg-black/25 px-2 py-0.5">
                {t('dates', { start: eventDay(event.startsOn, lang), end: eventDay(event.endsOn, lang) })}
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[#b91c1c]">
                {event.running ? t('daysLeft', { count: event.daysLeft }) : t('ended', { date: eventDay(event.claimUntil, lang) })}
              </span>
            </p>
          </div>
        </div>

        {/* The goal first: what finishing every mission wins, and how far along the player is. */}
        <GameWell className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <span className="p-2">
            <AvatarFrame frame={prizeFrame} size={56} thickness={4} radius={12}>
              <img src={avatarSrc} alt="" className="block h-14 w-14 rounded-xl bg-[#2b2f45] object-cover" />
            </AvatarFrame>
          </span>
          <div className="min-w-0 flex-1 basis-48">
            <p className="text-xs font-black uppercase tracking-wide text-[#9a3412]">{t('prize.label')}</p>
            <p className="text-base font-black leading-tight">{t(`${event.code}.prize`)}</p>
            <p className="mt-0.5 text-xs leading-snug text-[#4a4f68]">
              {event.prize.claimed ? t('prize.claimed') : t('prize.howTo', { count: event.missions.length })}
            </p>
            {!event.prize.claimed && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1">
                  <ProgressBar value={done} max={event.missions.length} label={t('missions')} />
                </div>
                <span className="text-xs font-black tabular-nums">{done}/{event.missions.length}</span>
              </div>
            )}
          </div>
          {event.prize.claimable && (
            <GameButton color="yellow" className="w-full sm:w-auto" loading={claiming === 'PRIZE'} disabled={claiming !== null} onClick={() => onClaim('PRIZE')}>
              {t('prize.claim')}
            </GameButton>
          )}
        </GameWell>

        <section aria-labelledby="event-missions">
          <h3 id="event-missions" className="mb-1.5 flex items-baseline justify-between px-1 text-sm font-black">
            {t('missions')}
            <span className="text-xs font-bold text-[#4a4f68]">{t('missionsDone', { done, total: event.missions.length })}</span>
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {event.missions.map((m) => {
              const finished = m.progress >= m.target;
              const go = onGo[MISSION_GO[m.code]];
              const name = t(`mission.${m.code}`, { count: m.target });
              return (
                <GameWell as="li" key={m.code} className="flex flex-col gap-1.5 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <GameIcon name={m.claimed ? 'checked' : MISSION_ICONS[m.code]} size={30} />
                    <p className={`min-w-0 flex-1 text-sm font-extrabold leading-tight ${m.claimed ? 'text-[#4a4f68]' : ''}`}>{name}</p>
                    {m.claimed ? (
                      <span className="shrink-0 text-xs font-black text-[#047857]">{t('claimed')}</span>
                    ) : finished ? (
                      <GameButton size="sm" color="green" className="shrink-0" loading={claiming === m.code} disabled={claiming !== null} onClick={() => onClaim(m.code)}>
                        {t('claim')}
                      </GameButton>
                    ) : event.running && go ? (
                      <GameButton
                        size="sm"
                        color="blue"
                        className="shrink-0"
                        aria-label={t('goAria', { mission: name })}
                        onClick={() => {
                          onClose();
                          go();
                        }}
                      >
                        {t('go')}
                      </GameButton>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <ProgressBar value={m.progress} max={m.target} label={name} />
                    </div>
                    <span className="text-xs font-black tabular-nums">{m.progress}/{m.target}</span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-black text-[#4a4f68]">
                      <span className="inline-flex items-center gap-0.5"><GameIcon name="xp" size={16} />+{m.rewardXp}</span>
                      <span className="inline-flex items-center gap-0.5"><GameIcon name="pawCoin" size={16} />+{m.rewardCoins}</span>
                    </span>
                  </div>
                </GameWell>
              );
            })}
          </ul>
        </section>

        <p className="px-1 text-[11px] leading-snug text-[#4a4f68]">{t('fineprint', { date: eventDay(event.claimUntil, lang) })}</p>
      </div>
    </Modal>
  );
}
