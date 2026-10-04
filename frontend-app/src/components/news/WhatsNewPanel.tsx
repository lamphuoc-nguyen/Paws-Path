import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import GameIcon from '../HUD/skin/GameIcon';
import { GameWell } from '../HUD/skin/GamePanel';
import { NEWS } from '../../config/whatsNew';
import type { NewsAction } from '../../config/whatsNew';

type Props = {
  open: boolean;
  onClose: () => void;
  /** How many of the newest posts were unread when the panel opened (they get a "New" tag). */
  unread: number;
  /** Opens what a post's button points to; posts whose action has no handler show no button. */
  actions: Partial<Record<NewsAction, () => void>>;
};

/** "What's New": release posts, newest first. */
export default function WhatsNewPanel({ open, onClose, unread, actions }: Props) {
  const { t, i18n } = useTranslation('news');
  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Modal open={open} onClose={onClose} title={t('title')} size="md" tone="game">
      <ul className="flex flex-col gap-2.5 text-[#2b2f45]">
        {NEWS.map((post, i) => {
          const action = post.action ? actions[post.action] : undefined;
          return (
            <GameWell as="li" key={post.id} className="flex gap-3 px-3 py-2.5">
              <GameIcon name={post.icon} size={40} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold text-[#4a4f68]">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  {i < unread && (
                    <span className="rounded-full bg-[#ef4444] px-1.5 py-px text-[10px] font-black uppercase text-white">{t('new')}</span>
                  )}
                </p>
                <h3 className="text-base font-black leading-snug">{t(`posts.${post.id}.title`)}</h3>
                <p className="mt-0.5 text-sm leading-snug">{t(`posts.${post.id}.body`)}</p>
                {action && post.action && (
                  <GameButton
                    size="sm"
                    color={post.action === 'event' ? 'yellow' : 'green'}
                    className="mt-2 !normal-case !tracking-normal"
                    onClick={() => {
                      onClose();
                      action();
                    }}
                  >
                    {t(`actions.${post.action}`)}
                  </GameButton>
                )}
              </div>
            </GameWell>
          );
        })}
      </ul>
    </Modal>
  );
}
