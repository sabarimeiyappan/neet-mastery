import { useEffect, useRef } from 'react';

const EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'] as const;

/** Calls onIdle after `minutes` without user activity. Fixes "session never expires". */
export function useIdleTimeout(enabled: boolean, minutes: number, onIdle: () => void) {
  const cb = useRef(onIdle);
  useEffect(() => { cb.current = onIdle; });

  useEffect(() => {
    if (!enabled) return;
    const ms = minutes * 60 * 1000;
    let timer = setTimeout(() => cb.current(), ms);
    let last = Date.now();

    const reset = () => {
      const now = Date.now();
      if (now - last < 1000) return; // throttle noisy events
      last = now;
      clearTimeout(timer);
      timer = setTimeout(() => cb.current(), ms);
    };

    EVENTS.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [enabled, minutes]);
}
