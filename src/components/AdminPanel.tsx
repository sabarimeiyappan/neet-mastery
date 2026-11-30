import { useMemo, useState } from 'react';
import { Activity, Home, Megaphone, Settings, Users } from 'lucide-react';
import { useAdminData } from '../hooks/useUserData';
import { replyToFeedback, setAnnouncement, setMaintenance } from '../services/db';
import type { AppConfig, Notify } from '../types/app';
import { formatDateTime } from '../utils/format';

/** Thin bar shown at the top for admins only. */
export function AdminBar({ name, onOpen }: { name: string; onOpen: () => void }) {
  return (
    <div className="bg-[#090f1d] border-b border-slate-800 px-6 py-2.5 flex items-center justify-between text-xs text-slate-300">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-md text-[11px] font-bold text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /><span>ADMINISTRATOR TERMINAL</span>
        </div>
        <div className="text-slate-400 text-xs hidden sm:block">Signed in as <span className="font-semibold text-slate-200">{name}</span></div>
      </div>
      <button onClick={onOpen} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-600/30">
        <Activity className="w-3.5 h-3.5" /><span>Candidate Hub</span>
      </button>
    </div>
  );
}

interface PanelProps {
  config: AppConfig;
  notify: Notify;
  onClose: () => void;
}

export function AdminPanel({ config, notify, onClose }: PanelProps) {
  const { users, feedback, error } = useAdminData(true);
  const [announcement, setAnnouncementText] = useState(config.announcement);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});

  const feedbackByUid = useMemo(() => new Map(feedback.map((f) => [f.uid, f])), [feedback]);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); notify(ok, 'success'); }
    catch (e) { console.error(e); notify('Action failed. Check your admin permission.', 'error'); }
  };

  const sendReply = (uid: string, email: string) => {
    const text = (replyDraft[uid] ?? '').trim();
    if (!text) return;
    void run(async () => {
      await replyToFeedback(uid, text);
      setReplyDraft((d) => ({ ...d, [uid]: '' }));
    }, `Reply sent to ${email}`);
  };

  return (
    <div className="fixed inset-4 sm:inset-10 z-50 bg-slate-950/95 backdrop-blur-md flex items-start justify-center p-4 overflow-y-auto rounded-3xl border border-slate-800 shadow-2xl">
      <div className="w-full max-w-6xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-900 dark:text-slate-100 my-auto">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
          <div>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">Live Candidate Database</span>
            <h2 className="text-xl font-bold">Candidate Activity, Scores, Suggestions &amp; Direct Replies</h2>
          </div>
          <button onClick={onClose} className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold px-3 py-1.5 rounded-xl text-xs cursor-pointer">✕ Close</button>
        </div>

        {error && <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400" role="alert">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
          <div>
            <label htmlFor="announce" className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5"><Megaphone className="w-4 h-4 text-indigo-500" /><span>Broadcast Announcement to All Users</span></label>
            <div className="flex gap-2">
              <input id="announce" type="text" maxLength={300} placeholder="e.g. Special Mock Test Live Now!" value={announcement} onChange={(e) => setAnnouncementText(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
              <button onClick={() => void run(() => setAnnouncement(announcement.trim()), 'Announcement broadcast to all users!')} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0 cursor-pointer shadow-md">Broadcast</button>
            </div>
          </div>
          <div className="flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5"><Settings className="w-4 h-4 text-amber-500" /><span>Platform Maintenance Banner</span></span>
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Show maintenance banner to users</span>
              <button onClick={() => void run(() => setMaintenance(!config.maintenance), config.maintenance ? 'Maintenance mode disabled.' : 'Maintenance mode enabled.')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${config.maintenance ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
                {config.maintenance ? 'Active (Turn Off)' : 'Inactive (Turn On)'}
              </button>
            </div>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/50 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl">
            <Users className="w-10 h-10 text-slate-400 mx-auto mb-2" /><p className="text-sm font-bold text-slate-700 dark:text-slate-300">No candidates yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[460px]">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-300 dark:border-slate-700 sticky top-0">
                  <th className="p-3">Candidate</th><th className="p-3">Activity</th><th className="p-3">Tests &amp; Last Score</th><th className="p-3">Suggestion</th><th className="p-3">Reply</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => {
                  const fb = feedbackByUid.get(u.uid);
                  return (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 bg-white dark:bg-slate-900 align-top">
                      <td className="p-3">
                        <strong className="block">{u.name}</strong>
                        <span className="text-slate-500 dark:text-slate-400">{u.email}</span>
                        {u.loginCount <= 1 && <span className="mt-1 block w-fit text-[10px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded-full">⭐ New User</span>}
                      </td>
                      <td className="p-3 font-mono text-slate-700 dark:text-slate-300 space-y-0.5">
                        <div>Last login: {formatDateTime(u.lastLoginAt)}</div>
                        <div className="text-rose-500">Last logout: {formatDateTime(u.lastLogoutAt)}</div>
                        <div className="text-emerald-600 dark:text-emerald-400 font-bold">{u.totalMinutes} min in app • {u.loginCount} logins</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold">{u.testsTaken} Tests Taken</div>
                        <div className="text-emerald-500 font-black">{u.testsTaken > 0 ? `${u.lastScore}/60 (${u.lastAccuracy}%)` : 'No score yet'}</div>
                        {u.lastSubject && <div className="text-slate-500 text-[11px]">{u.lastSubject}</div>}
                      </td>
                      <td className="p-3 max-w-[260px]">
                        {fb?.message ? <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl break-words">“{fb.message}”<span className="block text-[10px] text-slate-500 mt-1">{formatDateTime(fb.updatedAt)}</span></div> : <span className="italic text-slate-400">No suggestions yet</span>}
                      </td>
                      <td className="p-3">
                        {fb?.reply && <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-[11px] mb-2 break-words"><strong>Sent:</strong> {fb.reply}</div>}
                        {fb?.message ? (
                          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                            <input type="text" maxLength={1000} placeholder="Type reply..." value={replyDraft[u.uid] ?? ''} onChange={(e) => setReplyDraft((d) => ({ ...d, [u.uid]: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[140px]" />
                            <button onClick={() => sendReply(u.uid, u.email)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer shadow-md">Send</button>
                          </div>
                        ) : <span className="italic text-slate-400">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <span>{users.length} candidate(s) • Live data from Firestore</span>
          <button onClick={onClose} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer shadow-md flex items-center gap-1.5"><Home className="w-3.5 h-3.5" /><span>Back to Home Hub</span></button>
        </div>
      </div>
    </div>
  );
}
