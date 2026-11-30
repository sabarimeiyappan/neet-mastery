import { useEffect, useState } from 'react';

/**
 * Wall-clock based countdown: stays accurate even if the browser throttles
 * background tabs (the old setInterval-decrement approach drifted).
 */
export function useExamTimer(running: boolean, durationSeconds: number) {
  const [remaining, setRemaining] = useState(durationSeconds);

  useEffect(() => {
    if (!running) return;
    const end = Date.now() + durationSeconds * 1000;
    setRemaining(durationSeconds);
    const id = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    }, 250);
    return () => window.clearInterval(id);
  }, [running, durationSeconds]);

  return remaining;
}
