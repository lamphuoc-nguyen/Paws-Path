import { useCallback, useState } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import { useTranslation } from 'react-i18next';

import { useWonders, useWonder3D } from './useWonders';
import type { Wonder } from '../services/wondersApi';
import type { ProgressResponse } from '../services/progressApi';
import { useToast } from '../components/ui/Toast';
import { playSfx } from '../utils/uiSound';

/** How a find on the map is rewarded: the server's progress, a "+XP" chip and fresh progress books. */
export interface MapRewards {
  applyProgress: (progress: ProgressResponse) => void;
  showXpPopup: (lng: number, lat: number, xp: number) => void;
  refreshProgressBooks: () => void;
}

/**
 * Hidden wonders: the sparkle hunt, the open wonder's card and its 3D terrain reveal.
 * `leaveLandmark` closes any open landmark (without its zoom-out) before a wonder is shown.
 */
export function useWonderHunt(
  enabled: boolean,
  mapRef: RefObject<MapRef | null>,
  leaveLandmark: () => void,
  { applyProgress, showXpPopup, refreshProgressBooks }: MapRewards,
) {
  const wonders = useWonders(enabled);
  const wonder3D = useWonder3D(mapRef);
  const { exit: exitWonder3D, enter: enterWonder3D } = wonder3D;
  const [openWonder, setOpenWonder] = useState<Wonder | null>(null);
  const [wonderJustFoundXp, setWonderJustFoundXp] = useState<number | null>(null);
  const toast = useToast();
  const { t: tWonders, i18n } = useTranslation('wonders');

  const closeWonder = useCallback((zoomOut = true) => {
    if (wonder3D.active) exitWonder3D(zoomOut);
    setOpenWonder(null);
    setWonderJustFoundXp(null);
  }, [wonder3D.active, exitWonder3D]);

  const showWonder = useCallback((w: Wonder, in3D: boolean) => {
    leaveLandmark();
    setOpenWonder(w);
    if (in3D) {
      playSfx('whoosh', 0.4);
      enterWonder3D(w);
    }
  }, [leaveLandmark, enterWonder3D]);

  const { discover: discoverWonder } = wonders;
  const handleWonderSparkle = useCallback((w: Wonder) => {
    discoverWonder(w.code)
      .then((result) => {
        if (result.newFind) {
          applyProgress(result.progress);
          showXpPopup(w.longitude, w.latitude, result.xpAwarded);
          playSfx('levelUp', 0.6);
          const name = i18n.language.startsWith('vi') ? result.wonder.nameVi : result.wonder.nameEn;
          toast.success(tWonders('discoveredToast', { name }));
          refreshProgressBooks();
        }
        setWonderJustFoundXp(result.xpAwarded);
        showWonder(result.wonder, true);
      })
      .catch(() => {
        playSfx('error', 0.4);
        toast.error(tWonders('discoverError'));
      });
  }, [discoverWonder, applyProgress, showXpPopup, i18n.language, toast, tWonders, refreshProgressBooks, showWonder]);

  return { wonders, wonder3D, openWonder, wonderJustFoundXp, closeWonder, showWonder, handleWonderSparkle };
}
