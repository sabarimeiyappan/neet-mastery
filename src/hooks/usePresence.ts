import { useEffect } from 'react';
import { heartbeat } from '../services/db';

/** Records real time-in-app: +1 minute for every visible minute (replaces the fake "Active" label). */
export function usePresence(uid: string | undefined) {
  useEffect(() => {
    if (!uid) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') heartbeat(uid).catch(() => undefined);
    }, 60000);
    return () => clearInterval(id);
  }, [uid]);
}
