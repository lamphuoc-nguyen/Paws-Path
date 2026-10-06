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

/**
 * A student's live-class strip: join from the lobby, then follow or explore alone.
 * Lobby: centred under the lobby's top bar. Globe, wide screens: placed by the parent (the
 * right-hand HUD column, top right), never wider than the room left beside the player HUD
 * (360px + 24px margin + 16px gap + the column's 64px right offset). Globe, phones: one line
 * pinned to the top, over the HUD and the landmark bottom sheet (z-65, which would otherwise hide
 * "Explore on my own"), under full-screen overlays (z-68 and up).
 */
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
      className={`pointer-events-auto flex items-center gap-x-3 gap-y-1.5 px-3 py-1.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.4)] ${
        inLobby
          ? 'absolute left-1/2 top-[76px] z-[45] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2'
          : 'max-sm:fixed max-sm:inset-x-3 max-sm:top-3 max-sm:z-[66] sm:max-w-[calc(100vw-464px)] sm:flex-wrap sm:justify-end'
      }`}
      style={{ color: ON_COLOR[color] }}
    >
      {/* The text says the same: on a phone's one-line strip the room goes to the text */}
      <span className={inLobby ? 'contents' : 'contents max-sm:hidden'}>{icon}</span>
      <span className="min-w-0 truncate text-xs font-extrabold max-sm:flex-1 sm:whitespace-normal sm:text-sm">{message}</span>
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
