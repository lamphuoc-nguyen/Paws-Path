import { useEffect, useRef, useState, useCallback } from 'react';
import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { authService } from '../services/authService';
import { refreshAccessToken } from '../services/apiClient';

// ─── Types ────────────────────────────────────────────────────────────────────
// Mirrors the backend EarthSyncMessage DTO (session/dto/EarthSyncMessage): field names must match
// or Jackson drops them.
export interface SyncCamera {
  lat: number;
  lng: number;
  zoom: number;
  pitch: number;
  heading: number;
}

/** What the teacher has open. Sent whole with every message, so the last one is the full state. */
export interface ClassMapSelection {
  country: string | null;
  province: string | null;
  landmark: string | null;
  /** The landmark is shown in 3D (model + buildings). */
  view3d: boolean;
}

/**
 * Teacher messages: CAMERA_MOVE, HEARTBEAT (keeps the session alive while the teacher is idle),
 * SELECT. Server messages: NO_DATA_YET, SESSION_STARTED, SESSION_ENDED, TEACHER_DISCONNECTED,
 * TEACHER_RESUMED.
 */
export interface EarthSyncMessage {
  sessionId?: string;
  action?: string;
  cameraPosition?: SyncCamera;
  /** 'selection' when targetSlug carries a ClassMapSelection as JSON. */
  targetType?: string;
  targetSlug?: string;
  timestamp?: number;
}

export const SELECTION_TARGET = 'selection';

export function encodeSelection(selection: ClassMapSelection): Pick<EarthSyncMessage, 'targetType' | 'targetSlug'> {
  return { targetType: SELECTION_TARGET, targetSlug: JSON.stringify(selection) };
}

/** The selection a message carries, or null when it carries none (server events, old clients). */
export function decodeSelection(message: EarthSyncMessage): ClassMapSelection | null {
  if (message.targetType !== SELECTION_TARGET || !message.targetSlug) return null;
  try {
    const raw = JSON.parse(message.targetSlug) as Partial<ClassMapSelection>;
    const pick = (v: unknown) => (typeof v === 'string' && v ? v : null);
    const landmark = pick(raw.landmark);
    return {
      country: pick(raw.country),
      province: pick(raw.province),
      landmark,
      view3d: !!landmark && raw.view3d === true,
    };
  } catch {
    return null;
  }
}

export type MonitoringStatus = 'idle' | 'connecting' | 'connected' | 'error';

export interface MonitoringEvent {
  id: string;
  receivedAt: string;
  message: EarthSyncMessage;
}

const MAX_EVENTS = 50;

// Derive the WS endpoint from the REST baseURL (http://localhost:8080/api) so a
// single config change covers both. Falls back to the local dev backend.
function buildWsUrl(): string {
  const fromEnv = import.meta.env.VITE_WS_URL as string | undefined;
  if (fromEnv) return fromEnv;
  // Same variable as apiClient's baseURL; nothing sets VITE_API_URL.
  const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined
    || 'http://localhost:8080/api';
  // http(s)://host/api  ->  ws(s)://host/ws
  const wsProto = apiBase.startsWith('https') ? 'wss' : 'ws';
  const url = new URL(apiBase);
  return `${wsProto}://${url.host}/ws`;
}

// ─── Hook ──────────────────────────────────────────────────────────────────────
// Opens a STOMP connection to the backend presentation channel and streams the
// live presentation sync messages for a class. The JWT is attached to the STOMP
// CONNECT headers, which WebSocketConfig.handleConnect reads to authenticate.
export function useStompMonitoring(classId: string | null) {
  const [status, setStatus] = useState<MonitoringStatus>('idle');
  const [events, setEvents] = useState<MonitoringEvent[]>([]);

  const clientRef = useRef<Client | null>(null);
  const subscriptionRef = useRef<StompSubscription | null>(null);
  // Ref mirror so the publish callback always reads the latest classId
  const classIdRef = useRef<string | null>(classId);
  classIdRef.current = classId;

  const pushEvent = useCallback((message: EarthSyncMessage) => {
    const evt: MonitoringEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      receivedAt: new Date().toISOString(),
      message,
    };
    setEvents(prev => [evt, ...prev].slice(0, MAX_EVENTS));
  }, []);

  const clearEvents = useCallback(() => setEvents([]), []);

  useEffect(() => {
    if (!classId) {
      setStatus('idle');
      return;
    }

    if (!authService.getAccessToken()) {
      setStatus('error');
      return;
    }

    setStatus('connecting');

    const client = new Client({
      brokerURL: buildWsUrl(),
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });
    // Set once the server has refused us for good, so the close that follows keeps 'error'.
    let refused = false;
    // One token refresh per refusal streak; reset by a successful connect.
    let refreshedForRetry = false;
    let pendingRefresh: Promise<string | null> | null = null;

    // Read the token on every (re)connect so a refreshed access token is picked up.
    // A reconnect waits for a refresh started by onStompError.
    client.beforeConnect = async () => {
      if (pendingRefresh) await pendingRefresh;
      client.connectHeaders = { Authorization: `Bearer ${authService.getAccessToken() ?? ''}` };
    };

    clientRef.current = client;

    client.onConnect = () => {
      setStatus('connected');
      refreshedForRetry = false;
      let liveMessageSeen = false;
      subscriptionRef.current = client.subscribe(
        `/topic/classes/${classId}/presentation`,
        (frame: IMessage) => {
          try {
            const message = JSON.parse(frame.body) as EarthSyncMessage;
            liveMessageSeen = true;
            pushEvent(message);
          } catch {
            // Ignore malformed frames
          }
        }
      );
      // Late-joiner state: the backend's @SubscribeMapping answers a subscription to the /app
      // destination once, with the last sync of the running session (or NO_DATA_YET).
      // A live message that arrived first is newer, so the cached state is then dropped.
      client.subscribe(`/app/classes/${classId}/presentation`, (frame: IMessage) => {
        try {
          const message = JSON.parse(frame.body) as EarthSyncMessage;
          if (!liveMessageSeen && message.action !== 'NO_DATA_YET') {
            pushEvent(message);
          }
        } catch {
          // Ignore malformed frames
        }
      });
    };

    // The server closes the socket after an ERROR frame. Retrying a refusal (not in the class,
    // account disabled) would loop forever, so stop. An expired access token shows up as
    // "Invalid token": refresh it once and let the client reconnect with the new one.
    client.onStompError = async (frame) => {
      const reason = frame.headers['message'];
      console.error('[STOMP] protocol error', reason, frame.body);
      if (reason === 'Invalid token' && !refreshedForRetry) {
        refreshedForRetry = true;
        pendingRefresh = refreshAccessToken();
        const accessToken = await pendingRefresh;
        pendingRefresh = null;
        if (accessToken) return;
      }
      refused = true;
      setStatus('error');
      void client.deactivate();
    };

    client.onWebSocketError = () => {
      setStatus('error');
    };

    client.onWebSocketClose = () => {
      if (refused) return;
      // After the client has been explicitly deactivated we set 'idle'.
      // A close during an active session means the transport dropped.
      if (client.active) {
        setStatus('connecting');
      } else {
        setStatus('idle');
      }
    };

    client.activate();

    return () => {
      // Cleanup: unsubscribe + deactivate. This closes the socket so the
      // backend's SessionDisconnectEvent fires for the teacher's socket.
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
      client.deactivate();
      clientRef.current = null;
    };
  }, [classId, pushEvent]);

  // Publish a sync message to /app/classes/{classId}/sessions/sync.
  // (Teacher-only path on the backend; students just consume.)
  const publish = useCallback((message: EarthSyncMessage) => {
    const client = clientRef.current;
    const cid = classIdRef.current;
    if (!client || !client.connected || !cid) return;
    client.publish({
      destination: `/app/classes/${cid}/sessions/sync`,
      body: JSON.stringify(message),
    });
  }, []);

  return { status, events, publish, clearEvents };
}
