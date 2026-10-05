import { useEffect, useRef, useState, useCallback } from 'react';
import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { authService } from '../services/authService';

// ─── Types ────────────────────────────────────────────────────────────────────
// Mirrors the backend EarthSyncMessage DTO
// (session/controller/EarthPresentationWebSocketController + dto/EarthSyncMessage).
export interface EarthSyncMessage {
  sessionId?: string;
  action?: string;
  cameraPosition?: { longitude?: number; latitude?: number; zoom?: number };
  targetType?: string;
  slug?: string;
  timestamp?: string;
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
    // Read the token on every (re)connect so a refreshed access token is picked up
    client.beforeConnect = () => {
      client.connectHeaders = { Authorization: `Bearer ${authService.getAccessToken() ?? ''}` };
    };

    clientRef.current = client;

    client.onConnect = () => {
      setStatus('connected');
      // Late-joiner state is delivered via @SubscribeMapping as the first frame.
      subscriptionRef.current = client.subscribe(
        `/topic/classes/${classId}/presentation`,
        (frame: IMessage) => {
          try {
            const message = JSON.parse(frame.body) as EarthSyncMessage;
            pushEvent(message);
          } catch {
            // Ignore malformed frames
          }
        }
      );
    };

    client.onStompError = (frame) => {
      console.error('[STOMP] protocol error', frame.headers['message'], frame.body);
      setStatus('error');
    };

    client.onWebSocketError = () => {
      setStatus('error');
    };

    client.onWebSocketClose = () => {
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
