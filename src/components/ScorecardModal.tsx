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

export function ScorecardModal({ user, subject, topic, stats, timeSpentSeconds, onPrint, onRetake, onReview, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#0b1324] border border-slate-700/80 rounded-3xl shadow-2xl p-6 sm:p-8 text-slate-100 my-auto relative overflow-hidden">
        <div className="flex items-start justify-between border-b border-slate-800 pb-5 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-lg shadow-emerald-500/25 shrink-0">
              <div className="w-full h-full bg-[#080e1a] rounded-[14.5px] flex items-center justify-center text-emerald-400"><Stethoscope className="w-6 h-6 animate-pulse" /></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">OFFICIAL NTA NEET-UG SIMULATION SCORECARD</span>
                <span className="text-xs text-slate-400">• 15-Minute Exam</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">{subject}: {topic}</h2>
              <p className="text-xs text-slate-400 mt-0.5">Candidate: <strong className="text-emerald-400">{user.name}</strong> • <span className="text-slate-300 font-mono">{user.email}</span></p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 transition cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-6">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-rose-500/30">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider"><span>TOTAL SCORE</span><Award className="w-4 h-4 text-rose-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-2">{stats.score} <span className="text-xs text-slate-400 font-normal">/ 60</span></div>
            <p className="text-[11px] text-slate-400 mt-1">Scheme: +4 Correct, -1 Incorrect</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider"><span>ACCURACY</span><Target className="w-4 h-4 text-emerald-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-2">{stats.accuracy}%</div>
            <p className="text-[11px] text-slate-400 mt-1">{stats.correct} correct of {stats.attempted} attempted</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-indigo-500/30">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider"><span>TIME TAKEN</span><Clock className="w-4 h-4 text-indigo-400" /></div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-400 mt-2 font-mono">{formatTime(timeSpentSeconds)}</div>
            <p className="text-[11px] text-slate-400 mt-1">Target: ~60s per question</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider"><span>BREAKDOWN</span><Sparkles className="w-4 h-4 text-amber-400" /></div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.correct} Corr</span>
              <span className="bg-rose-500/20 text-rose-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.wrong} Wrong</span>
              <span className="bg-slate-800 text-slate-300 font-bold px-2 py-1 rounded-lg text-xs font-mono">{stats.skipped} Skip</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Total {stats.total} Questions</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="text-xs text-slate-400 font-mono">Built by <strong>Sabari Meiyappan M (VIT Vellore)</strong></span>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button onClick={onPrint} className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-600/30"><Printer className="w-4 h-4" /><span>Download / Print PDF Report</span></button>
            <button onClick={onRetake} className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"><RotateCcw className="w-4 h-4" /><span>Retake Exam</span></button>
            <button onClick={onReview} className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5 transition cursor-pointer"><span>View Analysis</span><ArrowRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
