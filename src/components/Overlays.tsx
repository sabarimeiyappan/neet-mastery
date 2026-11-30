import { AlertCircle, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../config/quotes';
import type { ToastType } from '../types/app';

export function Toast({ toast }: { toast: { message: string; type: ToastType } | null }) {
  if (!toast) return null;
  const tone =
    toast.type === 'success' ? 'bg-emerald-900 text-white border-emerald-700'
    : toast.type === 'error' ? 'bg-rose-900 text-white border-rose-700'
    : 'bg-slate-900 text-white border-slate-700';
  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md" role="status" aria-live="polite">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold border ${tone}`}>
        {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          : toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          : <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

export function MotivationModal({
  quoteIndex, onConfirm, onCancel,
}: { quoteIndex: number; onConfirm: () => void; onCancel: () => void }) {
  const q = MOTIVATIONAL_QUOTES[quoteIndex % MOTIVATIONAL_QUOTES.length];
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-3 text-2xl">🎯</div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          National Medical Aspirant Protocol
        </span>
        <blockquote className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mt-4 mb-3 leading-relaxed italic">“{q.quote}”</blockquote>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-5">— {q.author}</p>
        <button onClick={onConfirm} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition text-sm cursor-pointer flex items-center justify-center gap-2">
          <span>I Am Ready • Begin Assessment</span><ArrowRight className="w-4 h-4" />
        </button>
        <button onClick={onCancel} className="mt-3 text-xs text-slate-500 hover:text-slate-300 cursor-pointer">Not now</button>
      </div>
    </div>
  );
}
