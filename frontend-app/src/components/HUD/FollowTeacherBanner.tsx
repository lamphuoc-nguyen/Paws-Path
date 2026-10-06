import { Compass, Loader2, Radio, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GameButton from './skin/GameButton';
import SkinFrame from './skin/SkinFrame';
import { buttonPiece, ON_COLOR } from './skin/uiSkin';

type Props = {
  /** The student is still in the lobby: offer to join instead of follow controls. */
  inLobby: boolean;
  teacherAway: boolean;
  optedOut: boolean;
  onJoin: () => void;
  onOptOut: () => void;
  onFollowAgain: () => void;
};

/** A student's live-class strip (top centre): join from the lobby, then follow or explore alone. */
export default function FollowTeacherBanner({ inLobby, teacherAway, optedOut, onJoin, onOptOut, onFollowAgain }: Props) {
  const { t } = useTranslation('mapui');
  const color = optedOut ? 'grey' : 'green';
  const message = inLobby
    ? t('follow.live')
    : optedOut
      ? t('follow.exploring')
      : teacherAway
        ? t('follow.teacherAway')
        : t('follow.following');
  const icon = inLobby ? (
    <Radio className="h-5 w-5 shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
  ) : teacherAway && !optedOut ? (
    <Loader2 className="h-5 w-5 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
  ) : (
    <Users className="h-5 w-5 shrink-0" aria-hidden="true" />
  );

  return (
    <SkinFrame
      skin={buttonPiece(color, 'rectangle', 'depth_flat')}
      role="status"
      aria-label={t('follow.label')}
      className={`pointer-events-auto absolute left-1/2 z-[45] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 px-3 py-1.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.4)] ${
        inLobby ? 'top-[76px]' : 'top-3 sm:top-4'
      }`}
      style={{ color: ON_COLOR[color] }}
    >
      {icon}
      <span className="min-w-0 text-sm font-extrabold">{message}</span>
      {inLobby ? (
        <GameButton size="sm" color="yellow" onClick={onJoin} className="shrink-0 whitespace-nowrap !normal-case !tracking-normal">
          {t('follow.join')}
        </GameButton>
      ) : optedOut ? (
        <GameButton size="sm" color="green" onClick={onFollowAgain} className="shrink-0 whitespace-nowrap !normal-case !tracking-normal">
          {t('follow.followAgain')}
        </GameButton>
      ) : (
        <GameButton
          size="sm"
          color="blue"
          icon={<Compass className="h-4 w-4" aria-hidden="true" />}
          onClick={onOptOut}
          className="shrink-0 whitespace-nowrap !normal-case !tracking-normal"
        >
          {t('follow.optOut')}
        </GameButton>
      )}
    </SkinFrame>
  );
}
