import { AlertTriangle } from 'lucide-react';

export function ConfigMissing() {
  return (
    <div className="min-h-screen bg-[#070b14] flex items-center justify-center p-6 text-slate-100 font-sans">
      <div className="max-w-lg bg-[#0b1324] border border-amber-500/40 rounded-3xl p-8">
        <div className="flex items-center gap-2 text-amber-400 font-bold mb-3">
          <AlertTriangle className="w-5 h-5" /> Firebase is not configured
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Copy <code className="text-emerald-400">.env.example</code> to{' '}
          <code className="text-emerald-400">.env.local</code>, fill in the four{' '}
          <code className="text-emerald-400">VITE_FIREBASE_*</code> values from your Firebase console, then restart the
          dev server. See <code className="text-emerald-400">SETUP.md</code>.
        </p>
      </div>
    </div>
  );
}
