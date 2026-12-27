import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { CheckCircle2, ClipboardCopy, Info } from 'lucide-react';
import { db } from '../services/firebase';
import type { AppUser } from '../types/app';
import type { TestWindowApi } from './useTestWindow';
import { TestResults } from './TestResults';
import { emailHash } from './scriptApi';

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const SHOW_RESULTS_FOR = 7 * 24 * 60 * 60 * 1000;

/** After the test: "submitted" notice, then the results and rank list from the results time onwards. */
export function TestStatusBanner({ user, tw, isAdmin }: { user: AppUser; tw: TestWindowApi; isAdmin: boolean }) {
  const [submitted, setSubmitted] = useState<boolean | null>(null);
  const [t, setT] = useState(() => Date.now());
  const [note, setNote] = useState('');
  const ended = !!tw.win && tw.phase === 'ended';

  useEffect(() => {
    const id = window.setInterval(() => setT(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ended) return;
    getDoc(doc(db, 'testSubmissions', user.uid)).then((s) => setSubmitted(s.exists())).catch(() => setSubmitted(false));
  }, [ended, user.uid]);

  if (!ended || !tw.win) return null;
  const resultsAt = tw.win.resultsAt;

  // Admin safety net: copy every answer sheet from Firestore so it can be pasted into the Submissions tab.
  const exportSubmissions = async () => {
    try {
      const snap = await getDocs(collection(db, 'testSubmissions'));
      const lines: string[] = [];
      for (const d of snap.docs) {
        const x = d.data();
        const ts = (x.submittedAt as { toDate?: () => Date } | undefined)?.toDate?.().toISOString() ?? '';
        lines.push([ts, x.name, x.email, x.answers, x.violations, x.reason, x.startedAt, await emailHash(String(x.email)), ''].join('\t'));
      }
      await navigator.clipboard.writeText(lines.join('\n'));
      setNote(`${lines.length} answer sheets copied. In the Submissions tab, delete the old rows (keep the header) and paste at A2.`);
    } catch (e) {
      console.error(e);
      setNote('Could not copy the submissions.');
    }
  };
  const adminTool = isAdmin && (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <button onClick={() => void exportSubmissions()} className="inline-flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl border border-slate-500/40 text-slate-600 dark:text-slate-300 cursor-pointer">
        <ClipboardCopy className="w-4 h-4" />Admin: copy all answer sheets
      </button>
      {note && <span className="text-xs text-slate-500">{note}</span>}
    </div>
  );

  if (t >= resultsAt) {
    if (t > resultsAt + SHOW_RESULTS_FOR) return null;
    return <>{adminTool}<TestResults user={user} submitted={submitted} /></>;
  }

  if (submitted === null) return null;
  const when = clock(resultsAt);
  return (
    <>
      {adminTool}
      <div className={`mb-5 rounded-2xl border p-4 flex items-start gap-3 text-sm ${submitted ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' : 'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-200'}`}>
        {submitted ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <Info className="w-5 h-5 shrink-0 mt-0.5" />}
        <span>
          {submitted
            ? `Your Full Mock Test is submitted. Your score, rank and answer key will be published at ${when} and emailed to you.`
            : `The Full Mock Test has ended. Results and the answer key will be published at ${when}.`}
        </span>
      </div>
    </>
  );
}
