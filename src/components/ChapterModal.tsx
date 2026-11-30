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
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-slate-900 dark:text-slate-100 my-auto">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
          <div>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">NCERT Chapter Selection Hub</span>
            <h2 className="text-xl font-bold">Choose Subject &amp; Chapter ({mode.toUpperCase()} Mode)</h2>
          </div>
          <button onClick={onClose} className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold px-3 py-1.5 rounded-xl text-xs cursor-pointer">✕ Close</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              onClick={() => onSelectSubject(s)}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                subject === s
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{subjectEmoji(s)}</span><span>{s}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-5">
          <button onClick={() => setCls('class12')} className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${pill(cls === 'class12')}`}>Class 12 Syllabus</button>
          <button onClick={() => setCls('class11')} className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${pill(cls === 'class11')}`}>Class 11 Syllabus</button>
        </div>

        <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
          {COMPLETE_NCERT_SYLLABUS[subject][cls].map((chapter, idx) => (
            <button
              key={chapter}
              onClick={() => onLaunch(chapter, cls)}
              className="w-full text-left p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-500/5 transition flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                <span className="text-xs sm:text-sm font-semibold group-hover:text-emerald-600 dark:group-hover:text-emerald-400">{chapter}</span>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <span>Start Test</span><ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
