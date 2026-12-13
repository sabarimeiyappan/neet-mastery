import { ArrowRight, ListFilter, Play, Sparkles, Target } from 'lucide-react';
import type { NEETSubject } from '../types/neet';
import type { AppUser, FeedbackRecord, TestAttemptRecord } from '../types/app';
import { COMPLETE_NCERT_SYLLABUS, SUBJECTS, subjectEmoji } from '../config/syllabus';
import { formatDateTime, formatTime } from '../utils/format';

interface Props {
  user: AppUser;
  attempts: TestAttemptRecord[];
  feedback: FeedbackRecord | null;
  onOpenChapterModal: (subject: NEETSubject, mode: 'practice' | 'exam') => void;
}

const card = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-sm';
const eyebrow = 'text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400';
const heading = 'text-base sm:text-xl font-extrabold text-slate-900 dark:text-white mt-0.5';
const step = 'w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5';

export function Dashboard({ user, attempts, feedback, onOpenChapterModal }: Props) {
  return (
    <div className="space-y-5 sm:space-y-7 min-w-0">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-[#0c162c] dark:via-[#091122] dark:to-[#060c18] border border-emerald-200 dark:border-slate-800 p-4 sm:p-8 text-slate-900 dark:text-white shadow-sm dark:shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-300"><Sparkles className="w-3.5 h-3.5 shrink-0" /><span>NTA NEET-UG MERIT MISSION 2026</span></div>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight break-words">Welcome, Aspirant <span className="text-emerald-700 dark:text-emerald-400">{user.name}</span></h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">Account: <strong className="text-slate-900 dark:text-white font-mono break-all">{user.email}</strong> • Verified Candidate. Every NCERT line mastered brings you closer to your white apron.</p>
        </div>
      </div>

      {feedback?.reply && (
        <div className={`${card} p-4 sm:p-7`}>
          <span className={eyebrow}>Direct Mentorship Hub</span>
          <h2 className={`${heading} mb-3`}>Private Response from Owner Sabari Meiyappan M</h2>
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs sm:text-sm text-emerald-800 dark:text-emerald-400 font-medium">
            <p className="break-words">{feedback.reply}</p>
            <span className="block mt-2 text-[10px] text-slate-500">{formatDateTime(feedback.repliedAt)}</span>
          </div>
        </div>
      )}

      <div className={`${card} p-4 sm:p-7`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <span className={eyebrow}>Personalized Candidate Learning Analytics</span>
            <h2 className={heading}>Recent Examination Performance &amp; Diagnostic Dossier</h2>
          </div>
          <span className="shrink-0 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">{attempts.length} Assessment Records Logged</span>
        </div>

        <div className="mt-5 sm:mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          <div className="lg:col-span-2 space-y-3.5 min-w-0">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Attempted Chapters &amp; Marks Breakdown</h3>
            {attempts.length === 0 && (
              <div className="p-5 sm:p-6 text-center text-xs text-slate-500 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">No mock exams yet. Take a 15-minute mock to see your analytics here.</div>
            )}
            {attempts.map((att) => (
              <div key={att.id} className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 hover:border-emerald-500/40 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="shrink-0 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-mono">{att.subject}</span>
                    <h4 className="min-w-0 break-words text-sm font-bold text-slate-900 dark:text-white">{att.chapter}</h4>
                  </div>
                  <span className="shrink-0 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">{formatDateTime(att.createdAt)} • {formatTime(att.timeSpentSeconds)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">Score: {att.score}/{att.totalScore}</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">Accuracy: {att.accuracy}%</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{att.correct} Correct</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">{att.wrong} Wrong (-{att.wrong} marks)</span>
                  <span className="text-slate-500 dark:text-slate-400">{att.skipped} Skipped</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-gradient-to-b dark:from-[#0a1222] dark:to-[#070d18] border border-emerald-200 dark:border-slate-700/80 text-slate-900 dark:text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2"><Target className="w-4 h-4 shrink-0" /><span>Actionable NCERT Growth Plan</span></div>
              <h4 className="text-sm font-bold mb-3">How to eliminate these errors:</h4>
              <ul className="space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2"><span className={step}>1</span><span>Open NCERT text and re-read exact summary margins for the chapters where you lost marks.</span></li>
                <li className="flex items-start gap-2"><span className={step}>2</span><span>A wrong answer costs 1 mark. If you are only guessing, leave it blank.</span></li>
              </ul>
            </div>
            <button onClick={() => onOpenChapterModal('Botany', 'practice')} className="w-full mt-5 sm:mt-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/30"><span>Launch Diagnostic Retest</span><ArrowRight className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4">
          <span className={eyebrow}>Full NCERT Curriculum Hub</span>
          <h2 className={heading}>Choose Subject to Practice or Take Mock Examination</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {SUBJECTS.map((sub) => {
            const c11 = COMPLETE_NCERT_SYLLABUS[sub].class11.length;
            const c12 = COMPLETE_NCERT_SYLLABUS[sub].class12.length;
            return (
              <div key={sub} className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-emerald-500/50 transition flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-base">{subjectEmoji(sub)}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">{c11 + c12} Chapters</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{sub}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Class 11 ({c11} Ch) • Class 12 ({c12} Ch)</p>
                </div>
                <div className="mt-4 sm:mt-5 space-y-2">
                  <button onClick={() => onOpenChapterModal(sub, 'practice')} className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"><ListFilter className="w-3.5 h-3.5 shrink-0 text-emerald-500" /><span>Select Chapter &amp; Practice</span></button>
                  <button onClick={() => onOpenChapterModal(sub, 'exam')} className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/25"><Play className="w-3.5 h-3.5 shrink-0" /><span>Select Chapter &amp; Mock CBT</span></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
