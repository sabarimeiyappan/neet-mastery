import { useEffect, useRef } from 'react';

/**
 * Detects leaving the exam (tab switch, app switch, window focus loss, exiting full screen)
 * and blocks copy, paste, cut, right-click, print and developer shortcuts while active.
 * It cannot stop a second device. It records and reports what the browser can see.
 */
export function useExamGuard(active: boolean, onViolation: (why: string) => void) {
  const cb = useRef(onViolation);
  useEffect(() => { cb.current = onViolation; });

  useEffect(() => {
    if (!active) return;
    let last = 0;
    let wasFullscreen = !!document.fullscreenElement;
    const fire = (why: string) => {
      const now = Date.now();
      if (now - last < 2000) return; // tab hidden + focus lost fire together: count once
      last = now;
      cb.current(why);
    };

    const onVisibility = () => { if (document.hidden) fire('You switched to another tab or app.'); };
    const onBlur = () => fire('The test window lost focus.');
    const onFullscreen = () => {
      if (document.fullscreenElement) wasFullscreen = true;
      else if (wasFullscreen) { wasFullscreen = false; fire('You exited full screen.'); }
    };
    const stop = (e: Event) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === 'F12' || e.key === 'PrintScreen' ||
          (mod && ['c', 'v', 'x', 'p', 's', 'u', 'a'].includes(k)) ||
          (mod && e.shiftKey && ['i', 'j', 'c'].includes(k))) e.preventDefault();
    };
    const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('contextmenu', stop);
    document.addEventListener('copy', stop);
    document.addEventListener('cut', stop);
    document.addEventListener('paste', stop);
    document.addEventListener('dragstart', stop);
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreen);
      document.removeEventListener('contextmenu', stop);
      document.removeEventListener('copy', stop);
      document.removeEventListener('cut', stop);
      document.removeEventListener('paste', stop);
      document.removeEventListener('dragstart', stop);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [active]);
}
