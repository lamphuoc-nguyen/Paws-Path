import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

import { encodeSelection } from './useStompMonitoring';
import type { ClassMapSelection, EarthSyncMessage, MonitoringStatus, SyncCamera } from './useStompMonitoring';

/** At most one camera message per this many ms: every sync costs the backend a DB query. */
const CAMERA_THROTTLE_MS = 250;
/** The backend pauses a class after 2 minutes without a sync, so an idle teacher still pings. */
const HEARTBEAT_MS = 30_000;

type Options = {
  /** True only for the class's teacher in monitoring mode (/map opened with the class in router state). */
  enabled: boolean;
  status: MonitoringStatus;
  publish: (message: EarthSyncMessage) => void;
  mapRef: RefObject<MapRef | null>;
  selection: ClassMapSelection;
};

/**
 * The teacher's side of a live class: sends the camera after each move (throttled), a heartbeat,
 * and the current selection. Every message carries the camera and the whole selection, so the
 * last one the backend caches is enough for a student who joins late.
 *
 * Returns the map's onMoveEnd handler.
 */
export function usePresentationPublisher({ enabled, status, publish, mapRef, selection }: Options) {
  const connected = enabled && status === 'connected';

  // Latest values for the timers and callbacks without re-subscribing them
  const selectionRef = useRef(selection);
  const lastSentRef = useRef(0);
  const trailingRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const camera = useCallback((): SyncCamera | undefined => {
    const map = mapRef.current?.getMap();
    if (!map) return undefined;
    const c = map.getCenter();
    return { lat: c.lat, lng: c.lng, zoom: map.getZoom(), pitch: map.getPitch(), heading: map.getBearing() };
  }, [mapRef]);

  const send = useCallback(
    (action: string) => {
      if (!connected) return;
      lastSentRef.current = Date.now();
      publish({ action, cameraPosition: camera(), ...encodeSelection(selectionRef.current), timestamp: Date.now() });
    },
    [connected, publish, camera],
  );

  // A new selection goes out at once (and on connect, so students and the late-joiner cache get
  // the state straight away; it also registers the teacher's socket for disconnect handling).
  const { country, province, landmark, view3d } = selection;
  useEffect(() => {
    selectionRef.current = { country, province, landmark, view3d };
    send('SELECT');
  }, [country, province, landmark, view3d, send]);

  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => send('HEARTBEAT'), HEARTBEAT_MS);
    return () => clearInterval(id);
  }, [connected, send]);

  useEffect(
    () => () => {
      if (trailingRef.current) clearTimeout(trailingRef.current);
    },
    [],
  );

  return useCallback(() => {
    if (!connected) return;
    if (trailingRef.current) clearTimeout(trailingRef.current);
    const wait = CAMERA_THROTTLE_MS - (Date.now() - lastSentRef.current);
    if (wait <= 0) {
      send('CAMERA_MOVE');
    } else {
      // Trailing send, so the class always ends up where the teacher stopped
      trailingRef.current = setTimeout(() => send('CAMERA_MOVE'), wait);
    }
  }, [connected, send]);
}
