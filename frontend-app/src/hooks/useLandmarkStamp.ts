import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import type { usePassport } from './usePassport';
import type { MapRewards } from './useWonderHunt';
import type { LandmarkDetail } from '../services/landmarkApi';
import { playSfx } from '../utils/uiSound';

/**
 * Opening a landmark's card stamps the passport (XP + fog lifts on the first visit only). Players
 * only: not for guests or teacher monitoring, nor for a landmark the teacher opened (`teacherLandmarkRef`).
 * Returns the screen-reader announcement of the last new stamp.
 */
export function useLandmarkStamp(
  openedLandmark: LandmarkDetail | null,
  userId: string | undefined,
  classId: string | null,
  teacherLandmarkRef: RefObject<string | null>,
  visitLandmark: ReturnType<typeof usePassport>['visit'],
  { applyProgress, showXpPopup, refreshProgressBooks }: MapRewards,
) {
  const [stampAnnouncement, setStampAnnouncement] = useState('');
  const { t: tPassport, i18n } = useTranslation('passport');

  useEffect(() => {
    if (!openedLandmark || !userId || classId) return;
    if (teacherLandmarkRef.current === openedLandmark.id) return;
    let cancelled = false;
    visitLandmark(openedLandmark.id)
      .then((result) => {
        if (cancelled || !result?.newStamp) return;
        applyProgress(result.progress);
        showXpPopup(openedLandmark.longitude, openedLandmark.latitude, result.xpAwarded);
        playSfx('stamp', 0.6);
        playSfx('reward', 0.35);
        const name = i18n.language.startsWith('vi') && openedLandmark.nameVi ? openedLandmark.nameVi : openedLandmark.nameEn;
        setStampAnnouncement(tPassport('card.announce', { name, xp: result.xpAwarded }));
        refreshProgressBooks();
      })
      .catch((err) => console.warn('Passport stamp failed', err));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stamp once per opened landmark
  }, [openedLandmark?.id, userId, classId]);

  return stampAnnouncement;
}
