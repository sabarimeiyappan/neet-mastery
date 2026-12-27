import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Flag, LayoutGrid, Loader2, LogOut, Maximize, X } from 'lucide-react';
import { db } from '../services/firebase';
import type { AppUser } from '../types/app';
import type { TestWindowApi } from './useTestWindow';
import { decryptPaper, fetchEncryptedPaper, type PaperQ } from './examPaper';
import { useExamGuard } from './useExamGuard';
import { deliverSubmission } from './scriptApi';

const MAX_VIOLATIONS = 3;
const SECTIONS = ['Physics', 'Chemistry', 'Botany', 'Zoology'];
type Opt = 'A' | 'B' | 'C' | 'D';
const OPTS: Opt[] = ['A', 'B', 'C', 'D'];
type Stage = 'loading' | 'gate' | 'running' | 'submitting' | 'done' | 'error';

interface Saved {
  answers: string[];   // '' or A-D
  marked: boolean[];
  visited: boolean[];
  cur: number;
  violations: number;
  startedAt: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const readStore = (k: string): Saved | null => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as Saved) : null; } catch { return null; } };
const writeStore = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

const CELL: Record<string, string> = {
  a: 'bg-emerald-600 text-white',
  v: 'bg-rose-600 text-white',
  m: 'bg-purple-600 text-white',
  am: 'bg-purple-700 text-white ring-2 ring-emerald-400',
  n: 'bg-slate-700/70 text-slate-200',
};

export function ExamRoom({ user, tw, onActive, onSignOut }: {
  user: AppUser; tw: TestWindowApi; onActive: (v: boolean) => void; onSignOut: () => void;
}) {
  const startAt = tw.win?.startAt ?? 0;
  const endAt = tw.win?.endAt ?? 0;
  const resultsAt = tw.win?.resultsAt ?? 0;
  const storeKey = `neet_exam_v1_${user.uid}_${startAt}`;
  const doneKey = `${storeKey}_done`;

  const [stage, setStage] = useState<Stage>('loading');
  const [paper, setPaper] = useState<PaperQ[] | null>(null);
  const [saved, setSaved] = useState<Saved>({ answers: [], marked: [], visited: [], cur: 0, violations: 0, startedAt: 0 });
  const [warning, setWarning] = useState<{ why: string; n: number } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [error, setError] = useState('');
  const [resumed, setResumed] = useState(false);

  const savedRef = useRef(saved);
  const paperRef = useRef(paper);
  const stageRef = useRef(stage);
  const submittingRef = useRef(false);
  useEffect(() => { savedRef.current = saved; paperRef.current = paper; stageRef.current = stage; });

  /* ── load: already submitted? otherwise fetch the encrypted paper and wait for the key ── */
  useEffect(() => {
    if (!startAt) return;
    let cancelled = false;
    (async () => {
      try {
        if (localStorage.getItem(doneKey)) { setStage('done'); return; }
      } catch { /* ignore */ }
      try {
        const snap = await getDoc(doc(db, 'testSubmissions', user.uid));
        if (snap.exists()) { try { localStorage.setItem(doneKey, '1'); } catch { /* ignore */ } if (!cancelled) setStage('done'); return; }
      } catch { /* offline: continue, the final write will tell */ }

      try {
        const encrypted = await fetchEncryptedPaper();
        let keyB64 = '';
        for (let i = 0; !cancelled && !keyB64; i++) {
          if (i > 60) throw new Error('key-timeout');
          try {
            const k = await getDoc(doc(db, 'testKey', 'main'));
            if (k.exists()) keyB64 = String(k.data().key || '');
          } catch { /* not released yet (server clock) or offline: retry */ }
          if (!keyB64) await sleep(1500);
        }
        if (cancelled) return;
        const qs = await decryptPaper(encrypted, keyB64);
        const n = qs.length;
        const draft = readStore(storeKey);
        const init: Saved = draft && draft.answers.length === n ? draft : {
          answers: Array(n).fill(''), marked: Array(n).fill(false), visited: Array(n).fill(false), cur: 0, violations: 0, startedAt: 0,
        };
        setPaper(qs);
        setSaved(init);
        setResumed(init.startedAt > 0);
        setStage('gate');
      } catch (e) {
        console.error(e);
        if (!cancelled) { setError('The exam paper could not be loaded. Please refresh this page. If it keeps failing, contact the organiser.'); setStage('error'); }
      }
    })();
    return () => { cancelled = true; };
  }, [startAt, user.uid, storeKey, doneKey]);

  // autosave on this device
  useEffect(() => {
    if (paper && (stage === 'running' || stage === 'gate')) writeStore(storeKey, saved);
  }, [saved, stage, paper, storeKey]);

  useEffect(() => { onActive(stage === 'running' || stage === 'submitting'); }, [stage, onActive]);
  useEffect(() => () => onActive(false), [onActive]);

  /* ── submit ── */
  const submit = useCallback(async (reason: string) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setStage('submitting');
    setConfirmOpen(false);
    setWarning(null);
    const s = savedRef.current;
    const n = paperRef.current?.length ?? 180;
    const payload = {
      name: user.name.slice(0, 100),
      email: user.email,
      answers: Array.from({ length: n }, (_, i) => s.answers[i] || '-').join(''),
      violations: s.violations,
      reason,
      startedAt: s.startedAt,
      submittedAt: serverTimestamp(),
      device: navigator.userAgent.slice(0, 120),
    };
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        await setDoc(doc(db, 'testSubmissions', user.uid), payload);
        try { localStorage.setItem(doneKey, '1'); localStorage.removeItem(storeKey); } catch { /* ignore */ }
        void deliverSubmission({ name: payload.name, email: payload.email, answers: payload.answers, violations: payload.violations, reason, startedAt: payload.startedAt });
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
        setStage('done');
        return;
      } catch (e) {
        if ((e as { code?: string }).code === 'permission-denied') {
          try {
            const sn = await getDoc(doc(db, 'testSubmissions', user.uid));
            if (sn.exists()) { try { localStorage.setItem(doneKey, '1'); } catch { /* ignore */ } setStage('done'); return; }
          } catch { /* ignore */ }
          setError('Your answers could not be saved because the submission window has closed.');
          setStage('error');
          return;
        }
        await sleep(3000); // network problem: keep trying
      }
    }
    setError('Your answers could not be sent. Check your internet connection and refresh this page.');
    setStage('error');
  }, [user.name, user.email, user.uid, storeKey, doneKey]);

  // the clock decides the end, not the student
  useEffect(() => {
    if (stage === 'running' && endAt && tw.now >= endAt) void submit('timeout');
  }, [tw.now, stage, endAt, submit]);

  /* ── proctoring ── */
  const onViolation = useCallback((why: string) => {
    if (stageRef.current !== 'running') return;
    const n = savedRef.current.violations + 1;
    setSaved((s) => ({ ...s, violations: n }));
    if (n >= MAX_VIOLATIONS) { void submit('violations'); return; }
    setWarning({ why, n });
  }, [submit]);
  useExamGuard(stage === 'running', onViolation);

  const enterFullscreen = async () => {
    try { if (document.fullscreenEnabled && !document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch { /* denied */ }
  };
  const begin = async () => {
    await enterFullscreen();
    setSaved((s) => ({ ...s, startedAt: s.startedAt || Date.now(), visited: s.visited.map((v, i) => v || i === s.cur) }));
    setStage('running');
  };
  const returnToTest = async () => { await enterFullscreen(); setWarning(null); };

  /* ── answering ── */
  const go = (i: number) => setSaved((s) => {
    const cur = Math.min(Math.max(i, 0), s.answers.length - 1);
    const visited = s.visited.slice(); visited[cur] = true;
    return { ...s, cur, visited };
  });
  const choose = (o: Opt) => setSaved((s) => { const a = s.answers.slice(); a[s.cur] = o; return { ...s, answers: a }; });
  const clearAnswer = () => setSaved((s) => { const a = s.answers.slice(); a[s.cur] = ''; return { ...s, answers: a }; });
  const toggleMark = (andNext: boolean) => {
    setSaved((s) => { const m = s.marked.slice(); m[s.cur] = andNext ? true : !m[s.cur]; return { ...s, marked: m }; });
    if (andNext) go(saved.cur + 1);
  };

  const sections = useMemo(() => {
    if (!paper) return [];
    return SECTIONS.map((name) => {
      const idx = paper.map((q, i) => (q.s === name ? i : -1)).filter((i) => i >= 0);
      return { name, idx };
    }).filter((s) => s.idx.length);
  }, [paper]);

  const stateOf = (i: number) => {
    const a = !!saved.answers[i], m = saved.marked[i], v = saved.visited[i];
    return a && m ? 'am' : m ? 'm' : a ? 'a' : v ? 'v' : 'n';
  };
  const counts = useMemo(() => {
    const c = { a: 0, v: 0, m: 0, am: 0, n: 0 };
    saved.answers.forEach((_, i) => {
      const a = !!saved.answers[i], m = saved.marked[i], v = saved.visited[i];
      c[a && m ? 'am' : m ? 'm' : a ? 'a' : v ? 'v' : 'n']++;
    });
    return c;
  }, [saved]);

  const remaining = Math.max(0, endAt - tw.now);
  const shell = 'fixed inset-0 z-[100] overflow-y-auto bg-[#05080f] text-slate-100 font-sans';

  /* ── simple screens ── */
  if (stage === 'loading') {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <div className="text-center">
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-emerald-400" />
          <p className="mt-4 text-lg font-semibold">Preparing your secure paper…</p>
          <p className="mt-1 text-sm text-slate-400">Please keep this page open.</p>
        </div>
      </div>
    );
  }

  if (stage === 'error') {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <div className="max-w-md text-center rounded-3xl border border-rose-400/30 bg-rose-500/10 p-8">
          <AlertTriangle className="w-10 h-10 mx-auto text-rose-300" />
          <p className="mt-4 text-sm text-slate-200">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-6 px-5 py-3 rounded-xl bg-emerald-600 font-bold text-sm cursor-pointer">Refresh</button>
        </div>
      </div>
    );
  }

  if (stage === 'submitting') {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <div className="text-center">
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-emerald-400" />
          <p className="mt-4 text-lg font-semibold">Submitting your answers…</p>
          <p className="mt-1 text-sm text-slate-400">Do not close this page.</p>
        </div>
      </div>
    );
  }

  if (stage === 'done') {
    const answered = saved.answers.filter(Boolean).length;
    return (
      <div className={`${shell} flex items-center justify-center p-5`}>
        <div className="w-full max-w-lg text-center rounded-3xl border border-emerald-400/25 bg-white/[0.04] p-8 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,.6)]">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 flex items-center justify-center"><CheckCircle2 className="w-9 h-9 text-emerald-400" /></div>
          <h1 className="mt-5 font-serif text-3xl font-semibold">Congratulations, {user.name.split(' ')[0]}!</h1>
          <p className="mt-2 text-slate-300">You have completed the Full Mock Test. Your answers are safely submitted.</p>
          {answered > 0 && <p className="mt-1 text-sm text-slate-400">You attempted {answered} of {paper?.length ?? 180} questions.</p>}
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300 leading-relaxed">
            Your score card, rank and the answer key will be emailed to <b className="text-white break-all">{user.email}</b> and shown on your dashboard at <b className="text-amber-200">{resultsAt ? clock(resultsAt) : '5:30 pm'}</b>.
          </div>
          <button onClick={onSignOut} className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-slate-300 border border-white/15 rounded-xl px-4 py-2.5 hover:bg-white/5 cursor-pointer"><LogOut className="w-4 h-4" />Sign out</button>
        </div>
      </div>
    );
  }

  if (!paper) return null;

  if (stage === 'gate') {
    return (
      <div className={`${shell} flex items-center justify-center p-5`}>
        <div className="w-full max-w-lg text-center rounded-3xl border border-white/10 bg-white/[0.04] p-8 sm:p-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.2em] uppercase text-rose-200 border border-rose-300/30 bg-rose-500/10"><span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />Test is live</span>
          <h1 className="mt-5 font-serif text-3xl font-semibold">{resumed ? 'Resume your test' : 'Your paper is ready'}</h1>
          <p className="mt-2 text-sm text-slate-400">Time left: <b className="font-mono text-white text-base">{fmt(remaining)}</b> • Ends at {clock(endAt)}</p>
          <p className="mt-5 text-sm text-slate-300 leading-relaxed">
            The clock is already running. Tap the button to enter full screen and {resumed ? 'continue' : 'begin'}. Leaving the test is recorded.
            {` After ${MAX_VIOLATIONS} violations the test is submitted automatically.`}
          </p>
          <button onClick={() => void begin()} className="mt-7 w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/25">
            <Maximize className="w-5 h-5" />{document.fullscreenEnabled ? (resumed ? 'Resume in full screen' : 'Enter full screen & start') : (resumed ? 'Resume test' : 'Start test')}
          </button>
        </div>
      </div>
    );
  }

  /* ── running ── */
  const q = paper[saved.cur];
  const section = sections.find((s) => s.idx.includes(saved.cur));
  const posInSection = section ? section.idx.indexOf(saved.cur) + 1 : 0;
  const lowTime = remaining <= 5 * 60 * 1000;
  const answeredAll = counts.a + counts.am;

  const palette = (
    <div>
      <div className="grid grid-cols-5 sm:grid-cols-9 lg:grid-cols-5 gap-2">
        {section?.idx.map((i) => (
          <button key={i} onClick={() => { go(i); setPaletteOpen(false); }} className={`relative h-10 rounded-lg text-sm font-bold cursor-pointer ${CELL[stateOf(i)]} ${i === saved.cur ? 'outline outline-2 outline-offset-2 outline-white' : ''}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] text-slate-300">
        {([['a', 'Answered', counts.a], ['v', 'Not answered', counts.v], ['n', 'Not visited', counts.n], ['m', 'Marked', counts.m], ['am', 'Answered + marked', counts.am]] as const).map(([k, l, c]) => (
          <div key={k} className="flex items-center gap-2"><span className={`w-6 h-6 rounded-md text-[10px] font-bold flex items-center justify-center ${CELL[k]}`}>{c}</span>{l}</div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`${shell} flex flex-col select-none`} onContextMenu={(e) => e.preventDefault()}>
      {/* top bar */}
      <div className="shrink-0 border-b border-white/10 bg-[#070b14]/95 backdrop-blur px-3 sm:px-6 py-2.5 flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 min-w-0 mr-2">
          <img src="/icon-192.png" alt="" className="w-8 h-8 rounded-lg" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span className="font-bold text-sm whitespace-nowrap">Full Mock Test</span>
        </div>
        <div className="flex-1 flex gap-1.5 overflow-x-auto">
          {sections.map((s) => {
            const done = s.idx.filter((i) => saved.answers[i]).length;
            const active = s.name === section?.name;
            return (
              <button key={s.name} onClick={() => go(s.idx[0])} className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${active ? 'bg-emerald-600 text-white' : 'bg-white/5 text-slate-300'}`}>
                {s.name} <span className="opacity-70">{done}/{s.idx.length}</span>
              </button>
            );
          })}
        </div>
        <div className={`shrink-0 font-mono font-extrabold text-base sm:text-lg px-3 py-1.5 rounded-xl border ${lowTime ? 'border-rose-400/60 bg-rose-500/15 text-rose-200 animate-pulse' : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'}`}>
          {fmt(remaining)}
        </div>
        <button onClick={() => setPaletteOpen(true)} className="lg:hidden shrink-0 p-2.5 rounded-xl border border-white/15 cursor-pointer" aria-label="Question palette"><LayoutGrid className="w-5 h-5" /></button>
        <button onClick={() => setConfirmOpen(true)} className="shrink-0 px-3 sm:px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer">Submit</button>
      </div>

      {/* body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 lg:grid lg:grid-cols-[1fr_320px] lg:gap-6">
          <div className="min-w-0">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span><b className="text-slate-200">{section?.name}</b> • Question {posInSection} of {section?.idx.length}</span>
              <span className="font-mono">Q{saved.cur + 1} / {paper.length}</span>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-7">
              <p className="text-[11px] tracking-widest uppercase text-emerald-300/80">{q.c}</p>
              <h2 className="mt-2 text-lg sm:text-xl font-semibold leading-relaxed text-white break-words">{q.t}</h2>
              <div className="mt-5 space-y-3" role="radiogroup">
                {OPTS.map((o, k) => {
                  const on = saved.answers[saved.cur] === o;
                  return (
                    <button key={o} role="radio" aria-checked={on} onClick={() => choose(o)} className={`w-full text-left flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border transition cursor-pointer ${on ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10 bg-white/[0.03] hover:border-white/30'}`}>
                      <span className={`w-8 h-8 shrink-0 rounded-lg text-sm font-bold flex items-center justify-center ${on ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-200'}`}>{o}</span>
                      <span className="min-w-0 break-words text-[15px]">{q.o[k]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <aside className="hidden lg:block mt-0">
            <div className="sticky top-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="text-sm font-bold mb-4">{section?.name} palette</h3>
              {palette}
            </div>
          </aside>
        </div>
      </div>

      {/* bottom bar */}
      <div className="shrink-0 border-t border-white/10 bg-[#070b14]/95 px-3 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-3">
          <button onClick={() => go(saved.cur - 1)} disabled={saved.cur === 0} className="p-3 rounded-xl border border-white/15 disabled:opacity-30 cursor-pointer" aria-label="Previous"><ChevronLeft className="w-5 h-5" /></button>
          <button onClick={() => toggleMark(true)} className="flex-1 sm:flex-none px-3 sm:px-5 py-3 rounded-xl bg-purple-600/90 hover:bg-purple-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"><Flag className="w-4 h-4" /><span>Mark &amp; next</span></button>
          <button onClick={clearAnswer} className="px-3 sm:px-5 py-3 rounded-xl border border-white/15 text-xs sm:text-sm font-bold cursor-pointer">Clear</button>
          <button onClick={() => go(saved.cur + 1)} disabled={saved.cur === paper.length - 1} className="flex-1 sm:flex-none sm:ml-auto px-3 sm:px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer">Save &amp; next<ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      {/* palette drawer (phones) */}
      {paletteOpen && (
        <div className="lg:hidden fixed inset-0 z-[110] bg-black/70 flex items-end" onClick={() => setPaletteOpen(false)}>
          <div className="w-full max-h-[80dvh] overflow-y-auto rounded-t-3xl bg-[#0b1324] border-t border-white/10 p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="font-bold">{section?.name} palette</h3><button onClick={() => setPaletteOpen(false)} className="p-2 cursor-pointer"><X className="w-5 h-5" /></button></div>
            {palette}
          </div>
        </div>
      )}

      {/* submit confirmation */}
      {confirmOpen && (
        <div className="fixed inset-0 z-[120] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0b1324] border border-white/10 p-6">
            <h3 className="text-lg font-bold">Submit the test?</h3>
            <p className="mt-2 text-sm text-slate-300">You cannot change your answers after submitting.</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-emerald-500/15 p-3"><div className="text-xl font-extrabold text-emerald-300">{answeredAll}</div>Answered</div>
              <div className="rounded-xl bg-white/5 p-3"><div className="text-xl font-extrabold">{paper.length - answeredAll}</div>Not answered</div>
              <div className="rounded-xl bg-purple-500/15 p-3"><div className="text-xl font-extrabold text-purple-300">{counts.m + counts.am}</div>Marked</div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => setConfirmOpen(false)} className="py-3 rounded-xl border border-white/15 text-sm font-bold cursor-pointer">Go back</button>
              <button onClick={() => void submit('manual')} className="py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-extrabold cursor-pointer">Submit now</button>
            </div>
          </div>
        </div>
      )}

      {/* violation warning */}
      {warning && (
        <div className="fixed inset-0 z-[130] bg-black/90 flex items-center justify-center p-4">
          <div className="w-full max-w-md text-center rounded-3xl border border-rose-400/40 bg-[#1a0b10] p-7">
            <AlertTriangle className="w-12 h-12 mx-auto text-rose-300" />
            <h3 className="mt-4 text-xl font-extrabold text-rose-100">Warning {warning.n} of {MAX_VIOLATIONS}</h3>
            <p className="mt-2 text-sm text-slate-200">{warning.why}</p>
            <p className="mt-3 text-sm text-rose-200">Leaving the test is recorded. After {MAX_VIOLATIONS} violations your test is submitted automatically.</p>
            <button onClick={() => void returnToTest()} className="mt-6 w-full py-3.5 rounded-xl bg-emerald-600 font-extrabold cursor-pointer">Return to test</button>
          </div>
        </div>
      )}
    </div>
  );
}
