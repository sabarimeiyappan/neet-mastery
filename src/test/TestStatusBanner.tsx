import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle2, Info } from 'lucide-react';
import { db } from '../services/firebase';
import type { AppUser } from '../types/app';
import type { TestWindowApi } from './useTestWindow';

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

/** Shown on the dashboard after the test has ended. Results and rank are added in the next stage. */
export function TestStatusBanner({ user, tw }: { user: AppUser; tw: TestWindowApi }) {
  const [submitted, setSubmitted] = useState<boolean | null>(null);
  const ended = !!tw.win && tw.phase === 'ended';

  useEffect(() => {
    if (!ended) return;
    getDoc(doc(db, 'testSubmissions', user.uid)).then((s) => setSubmitted(s.exists())).catch(() => setSubmitted(false));
  }, [ended, user.uid]);

  if (!ended || submitted === null || !tw.win) return null;
  const when = clock(tw.win.resultsAt);
  return (
    <div className={`mb-5 rounded-2xl border p-4 flex items-start gap-3 text-sm ${submitted ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' : 'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-200'}`}>
      {submitted ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <Info className="w-5 h-5 shrink-0 mt-0.5" />}
      <span>
        {submitted
          ? `Your Full Mock Test is submitted. Your score, rank and answer key will be published at ${when} and emailed to you.`
          : `The Full Mock Test has ended. Results and the answer key will be published at ${when}.`}
      </span>
    </div>
  );
}
