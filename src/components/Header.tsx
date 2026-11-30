import {
  BookOpen, CheckCircle2, Clock, FileText, Home, LogOut, MessageSquare, Moon, Stethoscope, Sun,
} from 'lucide-react';
import type { AppMode, NEETSubject } from '../types/neet';
import type { Tab } from '../types/app';
import { formatTime } from '../utils/format';

interface HeaderProps {
  activeTab: Tab;
  appMode: AppMode;
  isDark: boolean;
  onNavigate: (tab: Tab) => void;
  onOpenChapterModal: (subject: NEETSubject, mode: 'practice' | 'exam') => void;
  onToggleDark: () => void;
  onSignOut: () => void;
}

export function Header({ activeTab, appMode, isDark, onNavigate, onOpenChapterModal, onToggleDark, onSignOut }: HeaderProps) {
  const tabBtn = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${active ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800'}`;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3 md:h-20 gap-3">
          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-lg shadow-emerald-500/25 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14.5px] flex items-center justify-center text-emerald-400"><Stethoscope className="w-5 h-5 sm:w-6 sm:h-6" /></div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">NEET <span className="text-emerald-500">Mastery</span></span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md"><CheckCircle2 className="w-3 h-3" />NTA Standard CBT</span>
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 font-medium">Standardized Medical CBT Simulation</div>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button onClick={() => onNavigate('dashboard')} className={tabBtn(activeTab === 'dashboard')}><Home className="w-3.5 h-3.5" /><span>Home Hub</span></button>
            <button onClick={() => onOpenChapterModal('Botany', 'practice')} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'assessment' && appMode === 'practice' ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800'}`}><BookOpen className="w-3.5 h-3.5" /><span className="hidden md:inline">Practice Drill</span></button>
            <button onClick={() => onOpenChapterModal('Botany', 'exam')} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'assessment' && appMode === 'exam' ? 'bg-emerald-600 text-white' : 'bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30'}`}><FileText className="w-3.5 h-3.5" /><span>15-Min Mock</span></button>
            <button onClick={() => onNavigate('feedback')} className={tabBtn(activeTab === 'feedback')}><MessageSquare className="w-3.5 h-3.5" /><span>Suggestions</span></button>
            <button onClick={onToggleDark} aria-label="Toggle dark mode" className="p-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer">{isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}</button>
            <button onClick={onSignOut} aria-label="Sign out" className="p-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-rose-400 transition cursor-pointer"><LogOut className="w-4 h-4" /></button>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function ExamTimerBar({ remaining, subject, topic, onSubmit }: { remaining: number; subject: string; topic: string; onSubmit: () => void }) {
  return (
    <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b-2 border-emerald-500/60 py-2.5 px-4 sticky top-16 md:top-20 z-30 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-slate-200">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full font-mono text-xs uppercase tracking-wider font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> NTA CBT EXAM LIVE
          </span>
          <span className="hidden sm:inline text-slate-300 font-medium">{subject} • {topic}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 border px-4 py-1.5 rounded-2xl font-mono font-black text-base tracking-widest shadow-inner ${remaining <= 60 ? 'bg-rose-600/20 border-rose-500/50 text-rose-300 animate-pulse' : 'bg-emerald-600/10 border-emerald-500/40 text-emerald-300'}`}>
            <Clock className="w-4 h-4" />
            <span>TIME REMAINING: {formatTime(remaining)}</span>
          </div>
          <button onClick={onSubmit} className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-4 py-1.5 rounded-xl text-xs transition shadow-md cursor-pointer active:scale-95">Submit Exam Now</button>
        </div>
      </div>
    </div>
  );
}
