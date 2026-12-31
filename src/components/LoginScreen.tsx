import { useState } from 'react';
import {
  Activity, AlertCircle, ArrowRight, CheckCircle2, KeyRound, Lock, Mail,
  ShieldCheck, Stethoscope, User as UserIcon,
} from 'lucide-react';
import type { AuthApi } from '../hooks/useAuth';
import { RegisterTestCard } from './RegisterTestCard';

// text-base on phones stops iPhone from zooming in when an input is tapped.
const inputCls =
  'w-full bg-[#070c17] border border-slate-700/80 group-hover:border-slate-600 rounded-xl px-4 py-3 pl-11 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all';
const primaryBtn =
  'w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-600/30 text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] border border-emerald-400/20';

export function LoginScreen({ auth }: { auth: AuthApi }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');

  const errorBox = auth.error && (
    <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2" role="alert">
      <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
      <span className="min-w-0 break-words">{auth.error}</span>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#070b14] flex flex-col items-center justify-center p-3 sm:p-4 text-slate-100 font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[450px] h-[450px] bg-emerald-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-teal-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="w-full max-w-[460px] relative z-10 my-auto py-4">
        <div className="bg-[#0b1324]/95 border border-slate-800 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl rounded-3xl p-5 sm:p-8 relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-80" />
          <div className="flex items-center gap-3 sm:gap-3.5 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-[1.5px] shadow-lg shadow-emerald-500/25 shrink-0">
              <div className="w-full h-full bg-[#080e1a] rounded-[14.5px] flex items-center justify-center text-emerald-400">
                <Stethoscope className="w-6 h-6 animate-pulse" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="text-xl font-bold tracking-tight text-white">NEET Mastery</h1>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                  NTA MERIT CBT • LEVEL 1
                </span>
              </div>
              <p className="text-xs text-emerald-400/90 font-medium mt-1 leading-snug">
                Master Every Line. Eliminate Every Negative Mark. Secure Your Medical College Seat.
              </p>
            </div>
          </div>

          {/* Opened a sign-in link on a different device: ask for the email */}
          {auth.needsEmailConfirm ? (
            <form
              onSubmit={(e) => { e.preventDefault(); void auth.confirmEmailForLink(confirmEmail); }}
              className="space-y-4"
            >
              <p className="text-xs text-slate-300">Please confirm the email address this sign-in link was sent to.</p>
              <div className="relative group">
                <input type="email" required value={confirmEmail} onChange={(e) => setConfirmEmail(e.target.value)} placeholder="Email address" className={inputCls} autoComplete="email" />
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
              {errorBox}
              <button type="submit" disabled={auth.busy} className={primaryBtn}>
                <Lock className="w-4 h-4" /><span>Confirm & Sign In</span>
              </button>
            </form>
          ) : auth.linkSentTo ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <span className="min-w-0 break-words">
                  A secure sign-in link was sent to <strong className="break-all">{auth.linkSentTo}</strong>. Open it on this device to finish
                  signing in. The link works once and expires.
                </span>
              </div>
              {errorBox}
              <button type="button" onClick={auth.backToEmailEntry} className="w-full text-center text-xs text-slate-400 hover:text-slate-200 py-2 transition-colors cursor-pointer">
                ← Use a different email
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void auth.signInGoogle()}
                disabled={auth.busy}
                className="w-full bg-[#0d1627] hover:bg-[#121e35] disabled:opacity-60 text-slate-100 border border-slate-700/80 hover:border-slate-500 font-semibold py-3 px-4 rounded-xl transition text-xs flex items-center justify-center gap-3 cursor-pointer shadow-md active:scale-[0.99]"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign In with Google Account</span>
              </button>

              <div className="flex items-center gap-3 my-4">
                <div className="h-[1px] bg-slate-800 flex-1" />
                <span className="min-w-0 text-center text-[10px] uppercase font-bold tracking-wide sm:tracking-widest text-slate-500">Or get an email sign-in link</span>
                <div className="h-[1px] bg-slate-800 flex-1" />
              </div>

              <form onSubmit={(e) => { e.preventDefault(); void auth.sendEmailLink(email, name); }} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1.5">Candidate Email Address</label>
                  <div className="relative group">
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email address" className={inputCls} autoComplete="email" />
                    <Mail className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1.5">Candidate Full Name</label>
                  <div className="relative group">
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Enter full name" className={inputCls} autoComplete="name" />
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                {errorBox}
                <button type="submit" disabled={auth.busy} className={primaryBtn}>
                  {auth.busy ? (
                    <span className="flex items-center gap-2"><Activity className="w-4 h-4 animate-spin" /> Sending...</span>
                  ) : (
                    <><span>Email Me a Sign-In Link</span><ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            </>
          )}

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><span>Verified email sign-in</span></span>
            <span className="font-mono text-slate-400">Secure Access</span>
          </div>
        </div>
        <RegisterTestCard />
        <footer className="mt-4 px-2 text-center text-[11px] sm:text-xs text-slate-400 font-mono leading-relaxed">
          <div>
            © 2026 NEET Mastery Platform — Built by{' '}
            <a
              href="https://sabari-meiyappan-m.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 underline"
            >
              Sabari Meiyappan M
            </a>{' '}
            (VIT Vellore). All rights reserved.
          </div>
          <div className="mt-1 flex items-center justify-center gap-2 text-slate-500">
            <a
              href="https://github.com/sabarimeiyappan"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 underline"
            >
              GitHub
            </a>
            <span>•</span>
            <a
              href="https://www.linkedin.com/in/sabari-meiyappan-m/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 underline"
            >
              LinkedIn
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}