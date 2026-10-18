import { useCallback, useEffect, useState } from 'react';

import { usePassport } from './usePassport';
import { useMastery } from './useMastery';
import { useAdvancements } from './useAdvancements';
import { useTitles } from './useTitles';
import type { Advancement } from '../services/booksApi';
import { playSfx } from '../utils/uiSound';

/**
 * The player's progress books on the map: passport stamps (and fog of war), mastery tracks,
 * advancement and discovery books, and titles, with whether each one is open.
 * `enabled` is off for guests and teacher monitoring.
 */
export function useProgressBooks(userId: string | undefined, enabled: boolean, level: number) {
  // ── Passport stamps + fog of war ─────────────────────────────────────────────
  const passport = usePassport(enabled);
  const [passportOpen, setPassportOpen] = useState(false);

  // ── Mastery tracks ───────────────────────────────────────────────────────────
  const mastery = useMastery(enabled);
  const { refresh: refreshMastery } = mastery;
  const [masteryOpen, setMasteryOpen] = useState(false);

  // ── Advancement + discovery books ────────────────────────────────────────────
  const [advancementToasts, setAdvancementToasts] = useState<Advancement[]>([]);
  const advancements = useAdvancements(userId, enabled, (fresh) =>
    setAdvancementToasts((q) => [...q, ...fresh])
  );
  const { refresh: refreshAdvancements } = advancements;
  const [advancementsOpen, setAdvancementsOpen] = useState(false);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const shiftAdvancementToast = useCallback(() => setAdvancementToasts((q) => q.slice(1)), []);
  /** Anything that can move progress (stamps, discoveries, claims) refreshes both trackers. */
  const refreshProgressBooks = useCallback(() => {
    void refreshMastery();
    void refreshAdvancements();
  }, [refreshMastery, refreshAdvancements]);

  // ── Titles (danh hiệu) ───────────────────────────────────────────────────────
  const masteryState = mastery.state;
  const titles = useTitles(userId, level, {
    stamps: passport.loaded ? passport.stampCount : null,
    discoveries: masteryState?.tracks.find((tr) => tr.code === 'RESEARCHER')?.value ?? null,
    medals: masteryState ? masteryState.tracks.reduce((n, tr) => n + tr.tiers.filter((x) => x.claimed).length, 0) : null,
  });
  const { loadStats: loadTitleStats } = titles;
  const [titlesOpen, setTitlesOpen] = useState(false);
  useEffect(() => {
    void loadTitleStats();
  }, [loadTitleStats]);
  const openTitles = useCallback(() => {
    setTitlesOpen(true);
    playSfx('bookOpen');
    void loadTitleStats();
  }, [loadTitleStats]);

  return {
    passport, passportOpen, setPassportOpen,
    mastery, masteryOpen, setMasteryOpen,
    advancements, advancementsOpen, setAdvancementsOpen, advancementToasts, shiftAdvancementToast,
    discoveryOpen, setDiscoveryOpen,
    titles, titlesOpen, setTitlesOpen, openTitles,
    refreshProgressBooks,
  };
}

export type ProgressBooks = ReturnType<typeof useProgressBooks>;
