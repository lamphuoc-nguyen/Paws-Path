import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { liveSessionApi } from '../services/liveSessionApi';
import { decodeSelection, useStompMonitoring } from './useStompMonitoring';
import type { ClassMapSelection, EarthSyncMessage } from './useStompMonitoring';

const EASE_MS = 800;
/** Floor for the ease when the teacher's camera streams in (orbit, drag): about one message apart. */
const STREAM_EASE_MS = 200;
const linear = (t: number) => t;

type Options = {
  /** Students on their own map (not a teacher's monitoring view). */
  enabled: boolean;
  /** Apply the teacher's camera and selection: only on the globe, not over the lobby. */
  canFollow: boolean;
  mapRef: RefObject<MapRef | null>;
  /** Mirror the teacher's country / province / landmark on this map. */
  applySelection: (selection: ClassMapSelection) => void;
};

export type FollowState = {
  /** The student's class has a live session right now. */
  live: boolean;
  /** Live, but the teacher's connection dropped (they may come back). */
  teacherAway: boolean;
  /** The student chose (or dragged the map) to explore on their own. */
  optedOut: boolean;
  optOut: () => void;
  followAgain: () => void;
};

/**
 * The student's side of a live class. Knows whether the class has a session (REST lookup, then the
 * SESSION_STARTED / SESSION_ENDED broadcasts) and, while it does, moves this map to the teacher's
 * camera and selection. Map messages outside a live session are ignored: the server can still hold
 * the last state of an ended session. Receive-only: the server drops anything a student publishes.
 */
export function useFollowTeacher({ enabled, canFollow, mapRef, applySelection }: Options): FollowState {
  const [classId, setClassId] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [teacherAway, setTeacherAway] = useState(false);
  const [optedOut, setOptedOut] = useState(false);

  // Look the class up once; the socket opens only after, so `live` is known before any message.
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    liveSessionApi.mine().then((s) => {
      if (cancelled || !s) return;
      setLive(s.status === 'ACTIVE' || s.status === 'PAUSED');
      setTeacherAway(s.status === 'PAUSED');
      setClassId(s.classId);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  const { events } = useStompMonitoring(enabled ? classId : null);

  // The teacher's latest state, kept while opted out so "Follow again" can jump straight to it
  const latestRef = useRef<EarthSyncMessage | null>(null);
  const follow = live && canFollow && !optedOut;
  // Latest values for the message handler; synced before it runs (effects run in order)
  const liveRef = useRef(live);
  const followRef = useRef(follow);
  const applyRef = useRef(applySelection);
  useEffect(() => {
    liveRef.current = live;
    followRef.current = follow;
    applyRef.current = applySelection;
  });

  // A one-off move eases in and out; a stream of moves (the teacher's 3D orbit sends one every
  // ~250 ms) eases linearly over the gap between messages, so the camera glides instead of
  // restarting from rest each time.
  const lastAppliedRef = useRef(0);
  const applyState = useCallback(
    (message: EarthSyncMessage) => {
      const map = mapRef.current?.getMap();
      const cam = message.cameraPosition;
      if (map && cam) {
        const now = Date.now();
        const gap = now - lastAppliedRef.current;
        lastAppliedRef.current = now;
        const streaming = gap < EASE_MS;
        map.easeTo({
          center: [cam.lng, cam.lat],
          zoom: cam.zoom,
          pitch: cam.pitch,
          bearing: cam.heading,
          duration: streaming ? Math.max(STREAM_EASE_MS, gap) : EASE_MS,
          ...(streaming ? { easing: linear } : {}),
        });
      }
      const selection = decodeSelection(message);
      if (selection) applyRef.current(selection);
    },
    [mapRef],
  );

  // Handle each new message once, oldest first (events are newest-first)
  const seenRef = useRef<string | null>(null);
  useEffect(() => {
    const seenAt = seenRef.current ? events.findIndex((e) => e.id === seenRef.current) : -1;
    const fresh = (seenAt === -1 ? events : events.slice(0, seenAt)).slice().reverse();
    if (fresh.length === 0) return;
    seenRef.current = events[0].id;

    // A start or end earlier in this batch counts for the messages after it. A message that
    // isn't applied now is still kept: the catch-up effect below applies it once following.
    let isLive = liveRef.current;
    let applyNow = followRef.current;
    for (const { message } of fresh) {
      switch (message.action) {
        case 'SESSION_STARTED':
          isLive = true;
          setLive(true);
          setTeacherAway(false);
          setOptedOut(false);
          break;
        case 'SESSION_ENDED':
          isLive = false;
          applyNow = false;
          setLive(false);
          setTeacherAway(false);
          setOptedOut(false);
          latestRef.current = null;
          break;
        case 'TEACHER_DISCONNECTED':
          if (isLive) setTeacherAway(true);
          break;
        case 'TEACHER_RESUMED':
          setTeacherAway(false);
          break;
        default:
          // Teacher state (CAMERA_MOVE, HEARTBEAT, SELECT, or the late-joiner copy)
          if (!message.cameraPosition) break;
          if (!isLive) break;
          setTeacherAway(false);
          latestRef.current = message;
          if (applyNow) applyState(message);
      }
    }
  }, [events, applyState]);

  // Starting to follow (joining from the lobby, Follow again) catches up at once
  useEffect(() => {
    if (follow && latestRef.current) applyState(latestRef.current);
  }, [follow, applyState]);

  // A drag or zoom by the student means they want to look around on their own
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !follow) return;
    const onMoveStart = (e: { originalEvent?: unknown }) => {
      if (e.originalEvent) setOptedOut(true);
    };
    map.on('movestart', onMoveStart);
    return () => {
      map.off('movestart', onMoveStart);
    };
  }, [mapRef, follow]);

  return {
    live,
    teacherAway,
    optedOut,
    optOut: useCallback(() => setOptedOut(true), []),
    followAgain: useCallback(() => setOptedOut(false), []),
  };
}
