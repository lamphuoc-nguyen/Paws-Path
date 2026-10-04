import { useCallback, useState } from 'react';

import MemoryTrip from './MemoryTrip';
import MemoryQuiz from './MemoryQuiz';
import type { ProgressResponse } from '../../services/progressApi';
import { playSfx } from '../../utils/uiSound';

/** Which review game is open (Memory Trip or Memory Quiz), and how to open and close them. */
// eslint-disable-next-line react-refresh/only-export-components
export function useReviewGames() {
  const [trip, setTrip] = useState(false);
  const [quiz, setQuiz] = useState(false);
  // Bumped when a review game closes so the lobby's "to review" counts refresh.
  const [refreshKey, setRefreshKey] = useState(0);

  const openTrip = useCallback(() => {
    playSfx('mapOpen');
    setTrip(true);
  }, []);
  const openQuiz = useCallback(() => {
    playSfx('bookOpen');
    setQuiz(true);
  }, []);
  const close = useCallback(() => {
    setTrip(false);
    setQuiz(false);
    setRefreshKey((n) => n + 1);
  }, []);

  return { tripOpen: trip, quizOpen: quiz, anyOpen: trip || quiz, refreshKey, openTrip, openQuiz, close };
}

type Props = {
  games: ReturnType<typeof useReviewGames>;
  /** "Go exploring" from a locked game: leave for the globe. */
  onExplore: () => void;
  /** New XP/level after a game that paid a reward. */
  onProgress: (progress: ProgressResponse) => void;
};

/** The open review game, full screen (nothing when none is open). */
export default function ReviewGames({ games, onExplore, onProgress }: Props) {
  if (!games.anyOpen) return null;
  const props = {
    open: true,
    onClose: games.close,
    onExplore: () => {
      games.close();
      onExplore();
    },
    onProgress,
  };
  return games.tripOpen ? <MemoryTrip {...props} /> : <MemoryQuiz {...props} />;
}
