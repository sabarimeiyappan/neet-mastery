import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { NEETSubject } from '../types/neet';
import type { NcertClass } from '../types/app';
import { COMPLETE_NCERT_SYLLABUS, SUBJECTS, subjectEmoji } from '../config/syllabus';

interface Props {
  subject: NEETSubject;
  mode: 'practice' | 'exam';
  onSelectSubject: (s: NEETSubject) => void;
  onClose: () => void;
  onLaunch: (topic: string, cls: NcertClass) => void;
}

const pill = (active: boolean) =>
  active
    ? 'bg-teal-600 text-white shadow-md'
    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';

export function ChapterModal({ subject, mode, onSelectSubject, onClose, onLaunch }: Props) {
  const [cls, setCls] = useState<NcertClass>('class12');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] flex flex-col bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 text-slate-900 dark:text-slate-100">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4 mb-4 sm:mb-5">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">NCERT Chapter Selection Hub</span>
            <h2 className="text-base sm:text-xl font-bold">Choose Subject &amp; Chapter ({mode.toUpperCase()} Mode)</h2>
          </div>
          <button onClick={onClose} className="shrink-0 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer">✕ Close</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 sm:mb-4">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              onClick={() => onSelectSubject(s)}
              className={`py-2.5 sm:py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                subject === s
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{subjectEmoji(s)}</span><span>{s}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 mb-4 sm:mb-5">
          <button onClick={() => setCls('class12')} className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${pill(cls === 'class12')}`}>Class 12 Syllabus</button>
          <button onClick={() => setCls('class11')} className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${pill(cls === 'class11')}`}>Class 11 Syllabus</button>
        </div>

        <div className="flex-1 min-h-0 sm:max-h-[320px] overflow-y-auto space-y-2 pr-1">
          {COMPLETE_NCERT_SYLLABUS[subject][cls].map((chapter, idx) => (
            <button
              key={chapter}
              onClick={() => onLaunch(chapter, cls)}
              className="w-full text-left p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-500/5 transition flex items-center justify-between gap-2 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                <span className="min-w-0 break-words text-xs sm:text-sm font-semibold group-hover:text-emerald-600 dark:group-hover:text-emerald-400">{chapter}</span>
              </div>
              <span className="shrink-0 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity">
                <span className="hidden sm:inline">Start Test</span><ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
