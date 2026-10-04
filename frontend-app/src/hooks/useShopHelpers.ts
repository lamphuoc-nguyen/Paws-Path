import { useCallback } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import { useTranslation } from 'react-i18next';

import { useToast } from '../components/ui/Toast';
import { SPARKLE_MIN_ZOOM as WONDER_SPARKLE_MIN_ZOOM } from '../components/MapLayers/WondersLayer';
import type { LandmarkSummary } from '../services/landmarkApi';
import type { Wonder } from '../services/wondersApi';
import { nearestTo } from '../utils/mapHelpers';
import { playSfx } from '../utils/uiSound';

type Options = {
  mapRef: RefObject<MapRef | null>;
  landmarks: LandmarkSummary[];
  stampedLandmarkIds: Set<string>;
  wonders: Wonder[];
  /** Spends one helper from the bag (rejects when there is none). */
  spendHelper: (code: 'SPARKLE_HINT' | 'WONDER_WHISPER') => Promise<unknown>;
  closeShop: () => void;
};

/**
 * The shop's map helpers. Sparkle hint flies near the closest landmark not found yet and Wonder
 * whisper near the closest hidden wonder; both land a little off target (wonders just short of
 * the zoom where their sparkles appear), so the player still has to spot it.
 */
export function useShopHelpers({ mapRef, landmarks, stampedLandmarkIds, wonders, spendHelper, closeShop }: Options) {
  const { t: tShop } = useTranslation('shop');
  const toast = useToast();

  const flyNear = useCallback(
    async <T extends { latitude: number; longitude: number }>(
      code: 'SPARKLE_HINT' | 'WONDER_WHISPER',
      hidden: T[],
      keys: { none: string; error: string; flying: string },
      jitter: [number, number],
      zoom: number,
    ) => {
      const map = mapRef.current?.getMap();
      if (!map) return;
      if (hidden.length === 0) {
        toast.success(tShop(keys.none));
        return;
      }
      try {
        await spendHelper(code);
      } catch {
        toast.error(tShop(keys.error));
        return;
      }
      const target = nearestTo(map.getCenter(), hidden);
      closeShop();
      playSfx('whoosh', 0.4);
      map.flyTo({
        center: [target.longitude + (Math.random() - 0.5) * jitter[0], target.latitude + (Math.random() - 0.5) * jitter[1]],
        zoom,
        duration: 2400,
        essential: true,
      });
      toast.success(tShop(keys.flying));
    },
    [mapRef, spendHelper, closeShop, toast, tShop],
  );

  const handleSparkleHint = useCallback(
    () => flyNear('SPARKLE_HINT', landmarks.filter((l) => !stampedLandmarkIds.has(l.id)),
      { none: 'hint.none', error: 'hint.error', flying: 'hint.flying' }, [1.6, 1.0], 5.6),
    [flyNear, landmarks, stampedLandmarkIds],
  );

  const handleWonderWhisper = useCallback(
    () => flyNear('WONDER_WHISPER', wonders.filter((w) => !w.foundAt),
      { none: 'whisper.none', error: 'whisper.error', flying: 'whisper.flying' }, [0.8, 0.5], WONDER_SPARKLE_MIN_ZOOM - 0.6),
    [flyNear, wonders],
  );

  return { handleSparkleHint, handleWonderWhisper };
}
