import { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { db } from '../services/firebase';

const TEST_END = new Date('2026-12-27T17:15:00+05:30').getTime();
// Paste the Apps Script web-app URL here (ends with /exec). Token must match TOKEN in Code.gs.
const MAIL_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzR9jHVMub_rEfLnufUYABXhh7HiGkWJXm1dJHbO8k_5yO3RpE1MHuRD9zMcrpBCnnWlA/exec';
const MAIL_TOKEN = 'neet-dec27';
const STATUS = ['12th (appearing)', 'Dropper / Repeater', '11th', 'Other'];

const field =
  'w-full bg-[#070c17] border border-slate-700/80 rounded-xl px-4 py-3 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500';

export function RegisterTestCard() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState(STATUS[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  if (Date.now() > TEST_END) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim()) return setError('Please enter your full name.');
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) return setError('Please enter a valid email address.');
    if (cleanPhone && cleanPhone.length !== 10) return setError('Enter a 10-digit number, or leave the WhatsApp field empty.');
    setBusy(true);
    setError('');
    try {
      await setDoc(doc(db, 'testRegistrations', cleanEmail), {
        name: name.trim().slice(0, 100),
        email: cleanEmail,
        whatsapp: cleanPhone,
        status,
        createdAt: serverTimestamp(),
      });
      // Confirmation email is sent by the Apps Script. A failure here must not block registration.
      if (MAIL_SCRIPT_URL.startsWith('https://')) {
        fetch(MAIL_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ token: MAIL_TOKEN, name: name.trim(), email: cleanEmail, whatsapp: cleanPhone, status }),
        }).catch(console.error);
      }
      setDone(true);
    } catch (err) {
      console.error(err);
      setError('This email may already be registered, or something went wrong. Please check and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 bg-[#0b1324]/95 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 text-slate-100">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center"><CalendarCheck className="w-5 h-5" /></div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold">Free Full Mock Test – 27 Dec 2026</h2>
          <p className="text-xs text-slate-400 mt-0.5">2:00 pm to 5:15 pm • Register now</p>
        </div>
      </div>

      {done ? (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300 flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>You are registered! On 27 Dec, sign in with <strong className="break-all">{email.trim().toLowerCase()}</strong> and start the test at 2:00 pm. A confirmation email is on its way (check Spam too).</span>
        </div>
      ) : (
        <form onSubmit={(e) => void submit(e)} className="space-y-3">
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Full name" autoComplete="name" />
          <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (use the same one to sign in)" autoComplete="email" />
          <input className={field} type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp number (optional)" autoComplete="tel" />
          <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {error && <p className="text-xs text-rose-300" role="alert">{error}</p>}
          <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm disabled:opacity-60 cursor-pointer">
            {busy ? 'Registering…' : 'Register for the test'}
          </button>
          <p className="text-[11px] text-slate-500">Optional. We will never share your number. Without it, we will send the reminder to your email.</p>
        </form>
      )}
    </div>
  );
}