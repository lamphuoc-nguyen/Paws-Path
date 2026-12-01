import { useTranslation } from 'react-i18next';

import type { ProgressBooks } from '../../hooks/useProgressBooks';
import type { useShop } from '../../hooks/useShop';
import { claimableCount } from '../../services/masteryApi';
import { playSfx } from '../../utils/uiSound';
import GameIcon from '../HUD/skin/GameIcon';
import PlayerHud from '../PlayerHud';

type Props = {
  books: ProgressBooks;
  shop: ReturnType<typeof useShop>;
  onOpenShop: () => void;
  avatarSrc: string;
  onAvatarClick?: () => void;
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  /** How many landmarks there are to stamp. */
  landmarkTotal: number;
  onOpenLearn: () => void;
  /** Reloads the wonders when the discovery book opens. */
  onRefreshWonders: () => void;
  onSparkleHint: () => void;
  onWonderWhisper: () => void;
  /** Dark map style: the ticket switches to night paper. */
  night: boolean;
  /** Ambient HUD animation (off on the Low graphics tier). */
  ambient: boolean;
};

/** The player HUD on the globe, with its book buttons (lessons, medals, advancements, discoveries, shop helpers). */
export default function MapPlayerHud({
  books, shop, onOpenShop, avatarSrc, onAvatarClick, name, level, xp, maxXp, landmarkTotal,
  onOpenLearn, onRefreshWonders, onSparkleHint, onWonderWhisper, night, ambient,
}: Props) {
  const { passport, mastery, advancements, titles } = books;
  const { t: tLearn } = useTranslation('learn');
  const { t: tMastery } = useTranslation('mastery');
  const { t: tBooks } = useTranslation('books');
  const { t: tShop } = useTranslation('shop');

  return (
    <PlayerHud
      avatarSrc={avatarSrc}
      onAvatarClick={onAvatarClick}
      coins={shop.state?.balance}
      coinGain={shop.gain}
      onCoinsClick={onOpenShop}
      avatarFrame={shop.state?.equippedFrame}
      avatarHat={shop.state?.equippedHat}
      wornBadge={shop.state?.equippedBadge}
      name={name}
      level={level}
      xp={xp}
      maxXp={maxXp}
      title={titles.equipped}
      onTitleClick={books.openTitles}
      night={night}
      ambient={ambient}
      stickers={passport.exploredIsos.length}
      passport={passport.loaded ? { count: passport.stampCount, total: landmarkTotal } : undefined}
      onPassportClick={() => {
        books.setPassportOpen(true);
        playSfx('mapOpen');
        if (passport.error) void passport.reload();
      }}
      books={[
        {
          key: 'learn',
          label: tLearn('open'),
          icon: <GameIcon name="book" size={26} />,
          onClick: onOpenLearn,
        },
        {
          key: 'mastery',
          label: claimableCount(mastery.state) > 0 ? tMastery('openAriaClaimable', { count: claimableCount(mastery.state) }) : tMastery('openAria'),
          icon: <GameIcon name="medalGold" size={26} />,
          badge: claimableCount(mastery.state),
          onClick: () => {
            books.setMasteryOpen(true);
            void mastery.refresh();
          },
        },
        {
          key: 'advancements',
          label: advancements.claimable > 0 ? tBooks('open.advancementsClaimable', { count: advancements.claimable }) : tBooks('open.advancements'),
          icon: <GameIcon name="scroll" size={26} />,
          badge: advancements.claimable,
          onClick: () => {
            playSfx('bookOpen');
            books.setAdvancementsOpen(true);
            void advancements.refresh();
          },
        },
        {
          key: 'discovery',
          label: tBooks('open.discovery'),
          icon: <GameIcon name="magnifier" size={26} />,
          onClick: () => {
            playSfx('bookOpen');
            books.setDiscoveryOpen(true);
            onRefreshWonders();
          },
        },
        ...(shop.owned('SPARKLE_HINT') > 0
          ? [{
              key: 'hint',
              label: tShop('hintButton', { count: shop.owned('SPARKLE_HINT') }),
              icon: <GameIcon name="target" size={26} />,
              badge: shop.owned('SPARKLE_HINT'),
              onClick: onSparkleHint,
            }]
          : []),
        ...(shop.owned('WONDER_WHISPER') > 0
          ? [{
              key: 'whisper',
              label: tShop('whisperButton', { count: shop.owned('WONDER_WHISPER') }),
              icon: <GameIcon name="star" size={26} />,
              badge: shop.owned('WONDER_WHISPER'),
              onClick: onWonderWhisper,
            }]
          : []),
      ]}
    />
  );
}
