import { useCallback, useEffect, useState } from 'react';

import { FIRST_GAME_STEP, TUTORIAL_STEPS, cacheTutorialSeen, markTutorialSeen, resetTutorial, tutorialSeen } from '../config/tutorial';
import { tutorialApi } from '../services/tutorialApi';
import type { ViewMode } from '../types';

type Options = {
  userId: string | undefined;
  /** Students outside teacher-led class sessions. */
  enabled: boolean;
  viewMode: ViewMode;
  countrySelected: boolean;
  provinceSelected: boolean;
};

/**
 * The first-run tutorial: which of Mai's steps is showing. Action steps move on by themselves when
 * the player does the thing (flies to the globe, picks a country or province, looks underground,
 * makes a discovery). Finishing or skipping is remembered per account (on the server, cached on the
 * device); `replay` starts over.
 */
export function useTutorial({ userId, enabled, viewMode, countrySelected, provinceSelected }: Options) {
  const [index, setIndex] = useState<number | null>(null);
  /** The player whose tutorial record the server has answered for. */
  const [checkedFor, setCheckedFor] = useState<string | null>(null);

  // Start once for a player who hasn't seen it on this device or (asking the server) any other.
  useEffect(() => {
    if (!enabled || !userId || tutorialSeen(userId)) return;
    let cancelled = false;
    tutorialApi.get()
      .then((state) => {
        if (cancelled) return;
        if (state.seen) cacheTutorialSeen(userId, state.outcome === 'SKIPPED' ? 'skipped' : 'done');
        else setIndex((i) => i ?? 0);
        setCheckedFor(userId);
      })
      .catch(() => {
        // Offline or an older server: go by this device.
        if (cancelled) return;
        setIndex((i) => i ?? 0);
        setCheckedFor(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, userId]);

  const step = index !== null ? TUTORIAL_STEPS[index] : null;

  const finish = useCallback((how: 'done' | 'skipped') => {
    if (userId) markTutorialSeen(userId, how);
    setIndex(null);
  }, [userId]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i === null) return null;
      if (i + 1 < TUTORIAL_STEPS.length) return i + 1;
      if (userId) markTutorialSeen(userId, 'done');
      return null;
    });
  }, [userId]);

  // Pressing Play Now (or any way into the game) during the lobby part jumps to the game part.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (step?.phase === 'lobby' && viewMode !== 'LOBBY') setIndex(FIRST_GAME_STEP);
  }, [step, viewMode]);

  // Action steps finish when the player does the thing.
  useEffect(() => {
    if (!step || step.kind !== 'action' || step.phase !== 'game') return;
    const done = step.id === 'globe' ? countrySelected
      : step.id === 'province' ? provinceSelected
        : step.id === 'dig' ? viewMode === 'PROVINCE_STRATIGRAPHY'
          : false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (done) next();
  }, [step, countrySelected, provinceSelected, viewMode, next]);

  // The first discovery (MapContainer fires "map-discovery" after saving one). Mai waits a moment
  // so the player can enjoy the discovery card first.
  useEffect(() => {
    if (step?.id !== 'discover') return;
    let timer: number | undefined;
    const onDiscovery = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(next, 2500);
    };
    window.addEventListener('map-discovery', onDiscovery);
    return () => {
      window.removeEventListener('map-discovery', onDiscovery);
      window.clearTimeout(timer);
    };
  }, [step, next]);

  const replay = useCallback(() => {
    if (userId) resetTutorial(userId);
    setIndex(0);
  }, [userId]);

  return {
    step,
    /** 1-based step number, for "3 / 13". */
    number: index === null ? 0 : index + 1,
    total: TUTORIAL_STEPS.length,
    active: step !== null,
    /** Still asking the server whether to start: hold other popups so they don't open underneath. */
    pending: enabled && !!userId && index === null && checkedFor !== userId && !tutorialSeen(userId),
    /** Lobby steps show in the lobby, game steps anywhere in the game. */
    visible: step !== null && (step.phase === 'lobby') === (viewMode === 'LOBBY'),
    next,
    skip: useCallback(() => finish('skipped'), [finish]),
    finish: useCallback(() => finish('done'), [finish]),
    replay,
  };
}
