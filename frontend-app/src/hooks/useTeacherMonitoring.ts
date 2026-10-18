import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { teacherService } from '../services/teacherService';
import { useStompMonitoring } from './useStompMonitoring';

/**
 * Teacher monitoring mode: the live STOMP connection to the class's presentation channel (only
 * while `classId` is set) and stopping the session. Unmounting deactivates the socket so the
 * backend's SessionDisconnectEvent fires for the teacher's connection.
 */
export function useTeacherMonitoring(classId: string | null) {
  const navigate = useNavigate();
  const [endingSession, setEndingSession] = useState(false);
  // i18n key (namespace `mapui`) of the last stop-session error, if any.
  const [monitorError, setMonitorError] = useState<string | null>(null);
  const { status, events, publish } = useStompMonitoring(classId);

  const stop = async () => {
    if (!classId) return;
    setEndingSession(true);
    setMonitorError(null);
    try {
      await teacherService.endSession(classId);
      // Navigating unmounts MapContainer -> useStompMonitoring cleanup closes the socket.
      navigate('/teacher-dashboard');
    } catch (err) {
      console.error('Failed to end session:', err);
      setMonitorError('monitor.stopError');
      setEndingSession(false);
    }
  };

  return { status, events, publish, endingSession, monitorError, stop };
}
