import { useEffect, useState } from 'react';
import { Award, Loader2, Trophy } from 'lucide-react';
import type { AppUser } from '../types/app';
import { emailHash, fetchResults, type ResultRow, type ResultsPayload } from './scriptApi';

const SUBJECTS = ['Physics', 'Chemistry', 'Botany', 'Zoology'];

export function TestResults({ user, submitted }: { user: AppUser; submitted: boolean | null }) {
  const [data, setData] = useState<ResultsPayload | null>(null);
  const [failed, setFailed] = useState(false);
  const [myHash, setMyHash] = useState('');

  useEffect(() => { void emailHash(user.email).then(setMyHash); }, [user.email]);

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;
    const load = async () => {
      try {
        const r = await fetchResults();
        if (!alive) return;
        setData(r);
        setFailed(false);
        if (!r.published) timer = window.setTimeout(load, 20000);
      } catch {
        if (!alive) return;
        setFailed(true);
        timer = window.setTimeout(load, 20000);
      }
    };
    void load();
    return () => { alive = false; window.clearTimeout(timer); };
  }, []);

  const shell = 'mb-6 rounded-3xl border border-amber-200/20 p-5 sm:p-7 text-slate-100 shadow-xl';
  const bg = { background: 'radial-gradient(600px 300px at 90% 0%,rgba(16,185,129,.22),transparent 60%),#070b14' };

  if (!data || !data.published) {
    return (
      <div className={shell} style={bg}>
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-400 shrink-0" />
          {failed ? 'Loading the results. Please wait…' : data ? 'Results are being calculated. This page updates by itself.' : 'Loading results…'}
        </div>
      </div>
    );
  }

  const all = data.all ?? [];
  const top = data.top ?? [];
  const mine: ResultRow | undefined = all.find((x) => x.h === myHash);
  const max = data.maxScore || 720;
  const perSubject = max / 4;
  const pct = mine ? Math.max(0, Math.min(100, (mine.s / max) * 100)) : 0;

  return (
    <div className={shell} style={bg}>
      <div className="flex items-center gap-2 text-amber-200">
        <Trophy className="w-5 h-5" />
        <h2 className="font-serif text-xl sm:text-2xl font-semibold">Full Mock Test: Results</h2>
      </div>
      <p className="mt-1 text-xs text-slate-400">{data.total ?? 0} candidates • average score {data.avg ?? 0} / {max}</p>

      {mine ? (
        <div className="mt-5 grid sm:grid-cols-[auto_1fr] gap-5 items-center">
          <div className="mx-auto w-36 h-36 rounded-full flex items-center justify-center" style={{ background: `conic-gradient(#10b981 ${pct}%, rgba(255,255,255,.1) 0)` }}>
            <div className="w-28 h-28 rounded-full bg-[#070b14] flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tabular-nums">{mine.s}</span>
              <span className="text-[11px] text-slate-400">out of {max}</span>
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-200/10 border border-amber-200/30 text-amber-200 text-sm font-bold"><Award className="w-4 h-4" />Rank {mine.r} of {data.total}</span>
              <span className="text-xs text-slate-400">{mine.c} correct • {mine.w} wrong • {mine.k} unattempted</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {SUBJECTS.map((s, i) => (
                <div key={s}>
                  <div className="flex justify-between text-xs text-slate-300"><span>{s}</span><span className="tabular-nums">{mine.p[i]} / {perSubject}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" style={{ width: `${Math.max(0, Math.min(100, (mine.p[i] / perSubject) * 100))}%` }} /></div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Your personal answer key (PDF) was emailed to <b className="text-slate-200 break-all">{user.email}</b>.</p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-300">
          {submitted === false ? 'You did not take this test, so there is no score for your account.' : 'Your result is not in the list yet. If you took the test, please contact the organiser.'}
        </p>
      )}

      <h3 className="mt-7 text-sm font-bold text-white">Top 10</h3>
      <div className="mt-2 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-[11px] uppercase tracking-wider text-slate-400">
            <tr><th className="text-left px-3 py-2">Rank</th><th className="text-left px-3 py-2">Name</th><th className="text-right px-3 py-2">Score</th><th className="text-right px-3 py-2 hidden sm:table-cell">Correct</th></tr>
          </thead>
          <tbody>
            {top.map((x) => (
              <tr key={x.h} className={`border-t border-white/5 ${x.h === myHash ? 'bg-emerald-500/15 font-bold' : ''}`}>
                <td className="px-3 py-2 tabular-nums">{x.r}</td><td className="px-3 py-2">{x.n}</td>
                <td className="px-3 py-2 text-right tabular-nums">{x.s}</td><td className="px-3 py-2 text-right tabular-nums hidden sm:table-cell">{x.c}</td>
              </tr>
            ))}
            {mine && mine.r > 10 && (
              <tr className="border-t border-white/10 bg-emerald-500/15 font-bold">
                <td className="px-3 py-2 tabular-nums">{mine.r}</td><td className="px-3 py-2">{mine.n} (you)</td>
                <td className="px-3 py-2 text-right tabular-nums">{mine.s}</td><td className="px-3 py-2 text-right tabular-nums hidden sm:table-cell">{mine.c}</td>
              </tr>
            )}
            {!top.length && <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-400">No submissions yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
