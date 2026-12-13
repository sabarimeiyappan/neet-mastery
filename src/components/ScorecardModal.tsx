import { ArrowRight, Award, Clock, Printer, RotateCcw, Sparkles, Stethoscope, Target, X } from 'lucide-react';
import type { AppUser } from '../types/app';
import type { ExamStats } from '../utils/scoring';
import { formatTime } from '../utils/format';

interface Props {
  user: AppUser;
  subject: string;
  topic: string;
  stats: ExamStats;
  timeSpentSeconds: number;
  onPrint: () => void;
  onRetake: () => void;
  onReview: () => void;
  onClose: () => void;
}

const tile = 'min-w-0 p-3 sm:p-4 rounded-2xl bg-slate-900/90 border';
const tileHead = 'flex items-center justify-between gap-1 text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider';
const btn = 'w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer';

export function ScorecardModal({ user, subject, topic, stats, timeSpentSeconds, onPrint, onRetake, onReview, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-start justify-center p-2 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#0b1324] border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 text-slate-100 my-auto">
        <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-4 sm:pb-5 mb-4 sm:mb-6">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="hidden sm:block w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-lg shadow-emerald-500/25 shrink-0">
              <div className="w-full h-full bg-[#080e1a] rounded-[14.5px] flex items-center justify-center text-emerald-400"><Stethoscope className="w-6 h-6 animate-pulse" /></div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-lg">OFFICIAL NTA NEET-UG SIMULATION SCORECARD</span>
                <span className="text-xs text-slate-400">• 15-Minute Exam</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white mt-1 break-words">{subject}: {topic}</h2>
              <p className="text-xs text-slate-400 mt-0.5">Candidate: <strong className="text-emerald-400">{user.name}</strong> • <span className="text-slate-300 font-mono break-all">{user.email}</span></p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="shrink-0 p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 transition cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3.5 mb-5 sm:mb-6">
          <div className={`${tile} border-rose-500/30`}>
            <div className={tileHead}><span>TOTAL SCORE</span><Award className="w-4 h-4 shrink-0 text-rose-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-2">{stats.score} <span className="text-xs text-slate-400 font-normal">/ {stats.total * 4}</span></div>
            <p className="text-[11px] text-slate-400 mt-1">Scheme: +4 Correct, -1 Incorrect</p>
          </div>
          <div className={`${tile} border-emerald-500/30`}>
            <div className={tileHead}><span>ACCURACY</span><Target className="w-4 h-4 shrink-0 text-emerald-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-2">{stats.accuracy}%</div>
            <p className="text-[11px] text-slate-400 mt-1">{stats.correct} correct of {stats.attempted} attempted</p>
          </div>
          <div className={`${tile} border-indigo-500/30`}>
            <div className={tileHead}><span>TIME TAKEN</span><Clock className="w-4 h-4 shrink-0 text-indigo-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-400 mt-2 font-mono">{formatTime(timeSpentSeconds)}</div>
            <p className="text-[11px] text-slate-400 mt-1">Target: ~60s per question</p>
          </div>
          <div className={`${tile} border-slate-700/80`}>
            <div className={tileHead}><span>BREAKDOWN</span><Sparkles className="w-4 h-4 shrink-0 text-amber-400" /></div>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.correct} Corr</span>
              <span className="bg-rose-500/20 text-rose-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.wrong} Wrong</span>
              <span className="bg-slate-800 text-slate-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.skipped} Skip</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Total {stats.total} Questions</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="order-2 lg:order-1 text-center text-[11px] sm:text-xs text-slate-400 font-mono">Built by <strong>Sabari Meiyappan M (VIT Vellore)</strong></span>
          <div className="order-1 lg:order-2 flex flex-col sm:flex-row items-center gap-2.5 w-full lg:w-auto sm:justify-center">
            <button onClick={onPrint} className={`${btn} bg-emerald-600 hover:bg-emerald-500 text-white`}><Printer className="w-4 h-4" /><span>Download / Print PDF Report</span></button>
            <button onClick={onRetake} className={`${btn} bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200`}><RotateCcw className="w-4 h-4" /><span>Retake Exam</span></button>
            <button onClick={onReview} className={`${btn} bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white`}><span>View Analysis</span><ArrowRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
