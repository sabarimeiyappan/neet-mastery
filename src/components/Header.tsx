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
  // Mobile: icon above label. Laptop: icon beside label.
  const navBase = 'min-w-0 px-1 lg:px-3.5 py-2 rounded-xl text-[11px] lg:text-xs font-bold transition flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-1.5 cursor-pointer whitespace-nowrap';
  const navIdle = 'text-slate-300 hover:bg-slate-800';
  const tabBtn = (active: boolean) => `${navBase} ${active ? 'bg-emerald-600 text-white shadow-md' : navIdle}`;
  const iconBtn = 'p-2.5 rounded-xl border border-slate-700 text-slate-300 transition cursor-pointer';

  return (
    <header className="relative lg:sticky lg:top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] lg:flex lg:items-center lg:justify-between items-center py-3 lg:py-0 lg:h-20 gap-x-3 gap-y-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-lg shadow-emerald-500/25 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14.5px] flex items-center justify-center text-emerald-400"><Stethoscope className="w-5 h-5 sm:w-6 sm:h-6" /></div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white whitespace-nowrap">NEET <span className="text-emerald-500">Mastery</span></span>
                <span className="hidden xl:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md"><CheckCircle2 className="w-3 h-3" />NTA Standard CBT</span>
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">Standardized Medical CBT Simulation</div>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:order-3">
            <button onClick={onToggleDark} aria-label="Toggle dark mode" className={`${iconBtn} hover:text-white`}>{isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}</button>
            <button onClick={onSignOut} aria-label="Sign out" className={`${iconBtn} hover:text-rose-400`}><LogOut className="w-4 h-4" /></button>
          </div>

          <nav className="col-span-2 grid grid-cols-4 gap-1 lg:flex lg:gap-2 lg:ml-auto lg:order-2">
            <button onClick={() => onNavigate('dashboard')} className={tabBtn(activeTab === 'dashboard')}><Home className="w-4 h-4 lg:w-3.5 lg:h-3.5" /><span>Home</span></button>
            <button onClick={() => onOpenChapterModal('Botany', 'practice')} className={`${navBase} ${activeTab === 'assessment' && appMode === 'practice' ? 'bg-slate-800 text-white' : navIdle}`}><BookOpen className="w-4 h-4 lg:w-3.5 lg:h-3.5" /><span>Practice</span></button>
            <button onClick={() => onOpenChapterModal('Botany', 'exam')} className={`${navBase} ${activeTab === 'assessment' && appMode === 'exam' ? 'bg-emerald-600 text-white' : 'bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30'}`}><FileText className="w-4 h-4 lg:w-3.5 lg:h-3.5" /><span>15-Min Mock</span></button>
            <button onClick={() => onNavigate('feedback')} className={tabBtn(activeTab === 'feedback')}><MessageSquare className="w-4 h-4 lg:w-3.5 lg:h-3.5" /><span>Suggestions</span></button>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function ExamTimerBar({ remaining, subject, topic, onSubmit }: { remaining: number; subject: string; topic: string; onSubmit: () => void }) {
  return (
    <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b-2 border-emerald-500/60 py-2.5 px-3 sm:px-4 sticky top-0 lg:top-20 z-30 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 text-xs sm:text-sm font-semibold text-slate-200">
        <div className="hidden sm:flex items-center gap-3 min-w-0">
          <span className="inline-flex shrink-0 items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full font-mono text-xs uppercase tracking-wider font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> NTA CBT EXAM LIVE
          </span>
          <span className="hidden md:inline truncate text-slate-300 font-medium">{subject} • {topic}</span>
        </div>
        <div className="flex w-full sm:w-auto shrink-0 items-center justify-between gap-2 sm:gap-4">
          <div className={`flex items-center gap-2 border px-3 sm:px-4 py-1.5 rounded-2xl font-mono font-black text-base tracking-widest shadow-inner ${remaining <= 60 ? 'bg-rose-600/20 border-rose-500/50 text-rose-300 animate-pulse' : 'bg-emerald-600/10 border-emerald-500/40 text-emerald-300'}`}>
            <Clock className="w-4 h-4" />
            <span><span className="hidden lg:inline">TIME REMAINING: </span>{formatTime(remaining)}</span>
          </div>
          <button onClick={onSubmit} className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition shadow-md cursor-pointer active:scale-95 whitespace-nowrap">Submit Exam</button>
        </div>
      </div>
    </div>
  );
}
