import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, LogOut, Maximize, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import type { AppUser } from '../types/app';
import type { TestWindowApi } from './useTestWindow';

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

const Digit = ({ v, label }: { v: string; label: string }) => (
  <div className="flex flex-col items-center">
    <div className="w-[25vw] max-w-[140px] aspect-[4/5] sm:aspect-square rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950/90 border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,.55)] flex items-center justify-center text-[11vw] sm:text-6xl font-extrabold tabular-nums text-white">
      {v}
    </div>
    <span className="mt-2 text-[10px] sm:text-xs tracking-[0.28em] uppercase text-slate-400">{label}</span>
  </div>
);

const STATS = [
  ['180', 'Questions'],
  ['195', 'Minutes'],
  ['720', 'Marks'],
  ['+4 / −1', 'Marking'],
];
const SECTIONS = [['Physics', '45'], ['Chemistry', '45'], ['Botany', '45'], ['Zoology', '45']];
const RULES = [
  'The test starts automatically at the scheduled time. You do not have to press anything.',
  'The test ends at the same time for everyone. If you join late, you get only the time that is left.',
  'Correct answer +4, wrong answer −1, unattempted 0.',
  'The test runs in full screen. Leaving the test (switching tab or app, exiting full screen) is recorded and gives a warning. Repeated violations submit the test automatically.',
  'Copy, paste and right-click are disabled during the test.',
  'Your answers are saved automatically on this device. Do not clear your browser data.',
  'You can submit only once. Results, rank and the answer key are published after the test and emailed to you.',
];

export function TestLobby({ user, tw, onSignOut }: { user: AppUser; tw: TestWindowApi; onSignOut: () => void }) {
  const { phase, win, now, synced } = tw;
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  if (!win) return null;
  const live = phase === 'live';
  const secs = Math.floor(Math.max(0, win.startAt - now) / 1000);
  const hh = String(Math.floor(secs / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const span = win.startAt - win.lobbyAt;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((now - win.lobbyAt) / span) * 100)) : 100;
  const fullscreenOk = typeof document !== 'undefined' && document.fullscreenEnabled;

  const checks = [
    { ok: online, good: 'Internet connected', bad: 'No internet connection', icon: online ? Wifi : WifiOff },
    { ok: synced, good: 'Clock synchronised with server', bad: 'Synchronising clock…', icon: Clock },
    { ok: fullscreenOk, good: 'Full screen supported', bad: 'Full screen not supported on this device. Stay on this screen during the test.', icon: Maximize },
  ];

  return (
    <div className="min-h-dvh w-full text-slate-100 font-sans select-none relative overflow-x-hidden"
      style={{ background: 'radial-gradient(700px 520px at 85% 10%,rgba(16,185,129,.22),transparent 60%),radial-gradient(600px 460px at 0% 100%,rgba(212,166,74,.14),transparent 62%),#04070e' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img src="/icon-192.png" alt="" className="w-10 h-10 shrink-0 rounded-xl" onError={(e) => { e.currentTarget.src = '/favicon-32.png'; }} />
          <div className="min-w-0">
            <div className="font-extrabold tracking-tight">NEET <span className="text-emerald-400">Mastery</span></div>
            <div className="text-[11px] text-slate-400 truncate">Full Mock Test • Secure exam mode</div>
          </div>
        </div>
        <button onClick={onSignOut} className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-slate-300 border border-white/15 rounded-xl px-3 py-2 hover:bg-white/5 cursor-pointer">
          <LogOut className="w-4 h-4" /><span className="hidden sm:inline">Sign out</span>
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <section className="text-center pt-8 sm:pt-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-amber-200 border border-amber-200/30 bg-amber-200/5">
            <span className={`w-2 h-2 rounded-full ${live ? 'bg-rose-400 animate-pulse' : 'bg-amber-200'}`} />
            {live ? 'Test is live' : 'Waiting room'}
          </span>
          <h1 className="mt-5 font-serif text-3xl sm:text-5xl font-semibold leading-tight">
            Christmas &amp; New Year Special<br /><span className="italic text-amber-200">Full Mock Test</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            {clock(win.startAt)} to {clock(win.endAt)} • Sunday, 27 December 2026
          </p>
        </section>

        <section className="mt-8 sm:mt-10">
          {live ? (
            <div className="max-w-xl mx-auto rounded-3xl border border-rose-400/30 bg-rose-500/10 p-6 text-center">
              <h2 className="text-xl font-bold text-rose-200">The test has started</h2>
              <p className="mt-2 text-sm text-slate-300">The exam room is opening. If it does not appear in a few seconds, refresh this page.</p>
              <p className="mt-3 text-xs text-amber-200">Rehearsal build: the exam room itself is added in the next update.</p>
            </div>
          ) : (
            <>
              <p className="text-center text-xs sm:text-sm tracking-[0.25em] uppercase text-slate-400 mb-4">Test starts in</p>
              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <Digit v={hh} label="Hours" />
                <span className="text-3xl sm:text-5xl font-bold text-slate-600 -mt-6">:</span>
                <Digit v={mm} label="Minutes" />
                <span className="text-3xl sm:text-5xl font-bold text-slate-600 -mt-6">:</span>
                <Digit v={ss} label="Seconds" />
              </div>
              <div className="max-w-md mx-auto mt-6 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-200 transition-all duration-1000" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-center text-xs text-slate-500 mt-3">The test begins automatically. Keep this page open.</p>
            </>
          )}
        </section>

        <section className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3">
          {STATS.map(([v, l]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
              <div className="text-2xl font-extrabold text-white">{v}</div>
              <div className="text-[11px] tracking-widest uppercase text-slate-400 mt-1">{l}</div>
            </div>
          ))}
        </section>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SECTIONS.map(([n, q]) => (
            <div key={n} className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-center text-xs text-emerald-200">
              <b>{n}</b> • {q} questions
            </div>
          ))}
        </div>

        <section className="mt-8 grid md:grid-cols-5 gap-5">
          <div className="md:col-span-3 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-bold text-white"><ShieldCheck className="w-5 h-5 text-emerald-400" />Exam rules</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
              {RULES.map((r, i) => (
                <li key={i} className="flex gap-3"><span className="w-6 h-6 shrink-0 rounded-full bg-emerald-400/15 text-emerald-300 text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span><span>{r}</span></li>
              ))}
            </ol>
          </div>
          <div className="md:col-span-2 space-y-5">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <h2 className="font-bold text-white">System check</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {checks.map((c) => (
                  <li key={c.good} className={`flex items-start gap-2 ${c.ok ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {c.ok ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />}
                    <span>{c.ok ? c.good : c.bad}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <h2 className="font-bold text-white">Candidate</h2>
              <div className="mt-3 text-sm text-slate-300 break-words">
                <div className="font-semibold text-white">{user.name}</div>
                <div className="text-slate-400 break-all">{user.email}</div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}