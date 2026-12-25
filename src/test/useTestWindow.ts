import { useEffect, useRef, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

export interface TestWindow {
  lobbyAt: number;    // app locks and the countdown starts
  startAt: number;    // exam starts
  endAt: number;      // exam ends for everyone
  resultsAt: number;  // results and rank are published
}
export type TestPhase = 'normal' | 'lobby' | 'live' | 'ended';

const toMs = (v: unknown): number | null => {
  const t = v as { toMillis?: () => number } | null;
  return t && typeof t.toMillis === 'function' ? t.toMillis() : null;
};

const computePhase = (w: TestWindow | null, now: number): TestPhase => {
  if (!w || now < w.lobbyAt) return 'normal';
  if (now < w.startAt) return 'lobby';
  if (now < w.endAt) return 'live';
  return 'ended';
};

/** Server clock offset taken from the HTTP Date header of our own site (accurate to about a second). */
async function sampleOffset(): Promise<number | null> {
  try {
    const t0 = Date.now();
    const res = await fetch(`/?t=${t0}`, { method: 'HEAD', cache: 'no-store' });
    const t1 = Date.now();
    const header = res.headers.get('date');
    if (!header) return null;
    return new Date(header).getTime() + 500 - (t0 + t1) / 2; // header is truncated to whole seconds
  } catch {
    return null;
  }
}
async function measureOffset(): Promise<number | null> {
  const samples: number[] = [];
  for (let i = 0; i < 3; i++) {
    const o = await sampleOffset();
    if (o !== null) samples.push(o);
  }
  if (!samples.length) return null;
  samples.sort((a, b) => a - b);
  return samples[Math.floor(samples.length / 2)];
}

/**
 * Reads appConfig/testWindow (set in the Firebase console) and turns it into a phase.
 * If the document is missing or disabled, the app behaves exactly as before.
 */
export function useTestWindow() {
  const [win, setWin] = useState<TestWindow | null>(null);
  const [phase, setPhase] = useState<TestPhase>('normal');
  const [now, setNow] = useState(() => Date.now());
  const [synced, setSynced] = useState(false);
  const offset = useRef(0);
  const winRef = useRef<TestWindow | null>(null);

  useEffect(() => {
    return onSnapshot(
      doc(db, 'appConfig', 'testWindow'),
      (snap) => {
        const d = snap.data();
        const lobbyAt = toMs(d?.lobbyAt), startAt = toMs(d?.startAt), endAt = toMs(d?.endAt), resultsAt = toMs(d?.resultsAt);
        if (!d || d.enabled === false || lobbyAt === null || startAt === null || endAt === null || resultsAt === null) {
          setWin(null);
          return;
        }
        setWin({ lobbyAt, startAt, endAt, resultsAt });
      },
      () => setWin(null),
    );
  }, []);

  useEffect(() => {
    let alive = true;
    const sync = () => measureOffset().then((o) => { if (alive && o !== null) { offset.current = o; setSynced(true); } });
    void sync();
    const id = window.setInterval(sync, 5 * 60 * 1000);
    return () => { alive = false; window.clearInterval(id); };
  }, []);

  useEffect(() => {
    winRef.current = win;
    const tick = () => {
      const n = Date.now() + offset.current;
      const p = computePhase(winRef.current, n);
      setPhase(p);
      const w = winRef.current;
      // keep the clock running for 10 minutes after the end so late submissions can finish
      if (p === 'lobby' || p === 'live' || (p === 'ended' && w && n < w.endAt + 10 * 60 * 1000)) setNow(n);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [win]);

  return { phase, win, now, synced };
}

export type TestWindowApi = ReturnType<typeof useTestWindow>;
