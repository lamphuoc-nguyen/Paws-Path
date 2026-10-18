import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { useFollowTeacher } from './useFollowTeacher';
import type { useLandmarks, useLandmark3DView } from './useLandmarks';
import type { ClassMapSelection } from './useStompMonitoring';
import { landmarkColor } from '../config/landmarkColors';
import { landmarkModel } from '../config/landmarkModels';
import { playSfx } from '../utils/uiSound';

type Options = {
  /** Students only, never in teacher monitoring. */
  enabled: boolean;
  /** On the globe (not the lobby or a cross-section). */
  canFollow: boolean;
  mapRef: RefObject<MapRef | null>;
  selectedCountry: string | null;
  setSelectedCountry: (iso: string | null) => void;
  selectedProvince: string | null;
  setSelectedProvince: (slug: string | null) => void;
  landmark: ReturnType<typeof useLandmarks>;
  landmark3D: ReturnType<typeof useLandmark3DView>;
  /** Set to the landmark the teacher opened, so it earns no stamp or XP here. */
  teacherLandmarkRef: RefObject<string | null>;
  /** Closes an open wonder card (without its zoom-out) before the teacher's landmark opens. */
  closeOpenWonder: () => void;
  clearCardStamp: () => void;
};

/**
 * Live class: a student's map follows the teacher's camera and selection, 3D view included.
 * The camera comes with the same message, so selecting here never flies anywhere. Also returns
 * the landmark card's own 3D buttons, which stop following (like dragging the map).
 */
export function useFollowTeacherMap({
  enabled, canFollow, mapRef,
  selectedCountry, setSelectedCountry, selectedProvince, setSelectedProvince,
  landmark, landmark3D, teacherLandmarkRef, closeOpenWonder, clearCardStamp,
}: Options) {
  const { select: selectLandmark, clear: clearLandmark } = landmark;
  const { enter: enterLandmark3D, exit: exitLandmark3D } = landmark3D;
  const [teacher3D, setTeacher3D] = useState(false);
  const applyTeacherSelection = (s: ClassMapSelection) => {
    if (s.country !== selectedCountry) setSelectedCountry(s.country);
    if (s.province !== selectedProvince) setSelectedProvince(s.province);
    if (s.landmark && s.landmark !== landmark.selectedId) {
      closeOpenWonder();
      teacherLandmarkRef.current = s.landmark;
      selectLandmark(s.landmark);
    } else if (!s.landmark && landmark.selectedId) {
      if (landmark3D.active) exitLandmark3D(false);
      clearLandmark();
      clearCardStamp();
    }
    setTeacher3D(s.view3d);
  };
  const followTeacher = useFollowTeacher({
    enabled,
    canFollow,
    mapRef,
    applySelection: applyTeacherSelection,
  });
  const followingTeacher = followTeacher.live && !followTeacher.optedOut && canFollow;

  // The teacher's 3D view: show the same model and buildings here (once the landmark's details
  // have loaded). Only the layers: the camera, orbit included, already follows the teacher.
  const teacher3DShownRef = useRef<string | null>(null);
  useEffect(() => {
    if (!followingTeacher) return;
    const d = landmark.detail;
    const want = teacher3D && d ? d.id : null;
    const shown = landmark3D.active ? teacher3DShownRef.current : null;
    if (want === shown) return;
    if (landmark3D.active) exitLandmark3D(false);
    teacher3DShownRef.current = want;
    if (want && d) {
      enterLandmark3D(d.longitude, d.latitude, landmarkColor(d.wikidataId, d.categoryEn), landmarkModel(d.wikidataId), false);
    }
  }, [followingTeacher, teacher3D, landmark.detail, landmark3D.active, enterLandmark3D, exitLandmark3D]);

  const viewLandmarkIn3D = () => {
    const d = landmark.detail;
    if (d) {
      // Taking over the 3D view is exploring on their own, like dragging the map
      if (followingTeacher) followTeacher.optOut();
      // Not the teacher's 3D view: "Follow again" replaces it with theirs
      teacher3DShownRef.current = 'own';
      playSfx('whoosh', 0.4);
      enterLandmark3D(d.longitude, d.latitude, landmarkColor(d.wikidataId, d.categoryEn), landmarkModel(d.wikidataId));
    }
  };
  const leaveLandmark3D = () => {
    if (followingTeacher) followTeacher.optOut();
    exitLandmark3D(true);
  };

  return { followTeacher, viewLandmarkIn3D, leaveLandmark3D };
}
