import { useEffect, useRef } from 'react';
import { sendHeartbeat } from '../services/api';

export const useHeartbeat = (kidProfileId: string | undefined, active: boolean) => {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!kidProfileId || !active) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Send initial heartbeat
    sendHeartbeat(kidProfileId).catch(() => {});

    intervalRef.current = setInterval(() => {
      sendHeartbeat(kidProfileId).catch(() => {});
    }, 60000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [kidProfileId, active]);
};
