import { useState } from 'react';
import { Send } from 'lucide-react';
import type { FeedbackRecord } from '../types/app';
import { formatDateTime } from '../utils/format';

interface Props {
  feedback: FeedbackRecord | null;
  onSubmit: (message: string) => Promise<void>;
  onBack: () => void;
}

export function FeedbackView({ feedback, onSubmit, onBack }: Props) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    try {
      await onSubmit(message);
      setText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">Direct Owner Communication</span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">App Suggestions &amp; Direct Owner Replies</h2>
          </div>
          <button onClick={onBack} className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">← Back to Home</button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Send suggestions or queries directly to creator Sabari Meiyappan M. You will receive private responses here. Sending again replaces your previous message.</p>

        <textarea
          rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Type your suggestion or doubt here..."
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex items-center justify-between mt-3">
          <button onClick={() => void send()} disabled={sending || !text.trim()} className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl text-xs transition shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer">
            <Send className="w-4 h-4" /><span>{sending ? 'Sending…' : 'Send Suggestion to Owner'}</span>
          </button>
          <span className="text-[11px] text-slate-500 font-mono">{text.length}/1000</span>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Suggestion &amp; Private Owner Response:</h3>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs text-slate-400">
              Your Suggestion: <span className="text-slate-700 dark:text-slate-200 font-medium">{feedback?.message ? `“${feedback.message}”` : 'No suggestion sent yet'}</span>
              {feedback?.updatedAt && <span className="ml-2 text-[10px] text-slate-500">({formatDateTime(feedback.updatedAt)})</span>}
            </div>
            {feedback?.reply ? (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 font-medium space-y-1">
                <strong className="block text-emerald-600 uppercase tracking-wider text-[10px]">Response from Owner Sabari Meiyappan M:</strong>
                <p>{feedback.reply}</p>
              </div>
            ) : feedback?.message ? (
              <div className="text-xs italic text-slate-500">Pending review from owner...</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
