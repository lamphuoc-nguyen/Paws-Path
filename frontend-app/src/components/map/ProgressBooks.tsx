import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import type { ProgressBooks as Books } from '../../hooks/useProgressBooks';
import type { ProgressResponse } from '../../services/progressApi';
import type { LandmarkSummary } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';
import { PASSPORT_STAMP_XP } from '../../services/passportApi';
import { playSfx } from '../../utils/uiSound';
import { useToast } from '../ui/Toast';
import PassportBook from '../passport/PassportBook';
import MasteryPanel from '../mastery/MasteryPanel';
import AdvancementBook from '../books/AdvancementBook';
import AdvancementToast from '../books/AdvancementToast';
import DiscoveryBook from '../books/DiscoveryBook';
import TitleBook from '../titles/TitleBook';

type Props = {
  books: Books;
  landmarks: LandmarkSummary[];
  wonders: Wonder[];
  trackedWonder: Wonder | null;
  onTrackWonder: ComponentProps<typeof DiscoveryBook>['onTrack'];
  onOpenLandmark: (l: LandmarkSummary) => void;
  onFlyToLandmark: (l: LandmarkSummary) => void;
  onVisitWonder: (w: Wonder) => void;
  /** Applies the progress the server sent back after a claim. */
  onProgress: (progress: ProgressResponse) => void;
  /** Advancement popups (off in teacher monitoring). */
  showToasts: boolean;
  toastsMuted: boolean;
};

/** The progress books' panels: passport, mastery, advancements, discoveries and titles, plus the advancement popups. */
export default function ProgressBooks({
  books, landmarks, wonders, trackedWonder, onTrackWonder,
  onOpenLandmark, onFlyToLandmark, onVisitWonder, onProgress, showToasts, toastsMuted,
}: Props) {
  const { passport, mastery, advancements, titles } = books;
  const { refresh: refreshMastery } = mastery;
  const { refresh: refreshAdvancements } = advancements;
  const toast = useToast();
  const { t: tMastery } = useTranslation('mastery');
  const { t: tBooks } = useTranslation('books');
  const { t: tTitles } = useTranslation('titles');

  return (
    <>
      <PassportBook
        open={books.passportOpen}
        onClose={() => books.setPassportOpen(false)}
        landmarks={landmarks}
        stamps={passport.stamps}
        stampXp={PASSPORT_STAMP_XP}
        loading={!passport.loaded}
        error={passport.error}
        onRetry={() => void passport.reload()}
        fogEnabled={passport.fogEnabled}
        onFogChange={passport.setFog}
        onOpenLandmark={onOpenLandmark}
        onFlyTo={onFlyToLandmark}
      />

      <MasteryPanel
        open={books.masteryOpen}
        onClose={() => books.setMasteryOpen(false)}
        state={mastery.state}
        error={mastery.error}
        onRetry={() => void refreshMastery()}
        claiming={mastery.claiming}
        onClaim={(track, tier) => {
          mastery
            .claim(track, tier)
            .then((result) => {
              onProgress(result.state.progress);
              playSfx('medal');
              void refreshAdvancements();
              toast.success(tMastery('claimedToast', { tier: tMastery(`tiers.${tier}`), xp: result.xpAwarded }));
            })
            .catch(() => {
              playSfx('error', 0.4);
              toast.error(tMastery('claimError'));
            });
        }}
      />

      <AdvancementBook
        open={books.advancementsOpen}
        onClose={() => books.setAdvancementsOpen(false)}
        state={advancements.state}
        error={advancements.error}
        claiming={advancements.claiming}
        onClaim={(code) => {
          advancements
            .claim(code)
            .then((result) => {
              onProgress(result.state.progress);
              playSfx('reward');
              toast.success(tBooks('toast.claimed', { name: tBooks(`advancements.items.${code}.name`), xp: result.xpAwarded }));
            })
            .catch(() => {
              playSfx('error', 0.4);
              toast.error(tBooks('toast.claimError'));
            });
        }}
      />

      <DiscoveryBook
        open={books.discoveryOpen}
        onClose={() => books.setDiscoveryOpen(false)}
        wonders={wonders}
        trackedCode={trackedWonder?.code ?? null}
        onTrack={onTrackWonder}
        onVisit={(w) => {
          books.setDiscoveryOpen(false);
          onVisitWonder(w);
        }}
      />

      {showToasts && (
        <AdvancementToast
          queue={books.advancementToasts}
          onShown={books.shiftAdvancementToast}
          muted={toastsMuted}
          onOpen={() => {
            books.setAdvancementsOpen(true);
            void refreshAdvancements();
          }}
        />
      )}

      <TitleBook
        open={books.titlesOpen}
        onClose={() => books.setTitlesOpen(false)}
        titles={titles.titles}
        equippedId={titles.equipped.id}
        stats={titles.stats}
        loadingStats={titles.loadingStats}
        statsError={titles.statsError}
        onEquip={(title) => {
          titles.equip(title);
          toast.success(tTitles('equippedToast', { name: tTitles(`names.${title.id}`) }));
        }}
      />
    </>
  );
}
