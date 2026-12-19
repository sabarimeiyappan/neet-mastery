import { useEffect, useState } from 'react';
import { collection, doc, getCountFromServer, getDoc, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import type { AppUser } from '../types/app';

const COLLECTION = 'rsvpDec27';
const DELAY_MS = 12_000; // popup appears 12 seconds after opening the app
const TEST_START = new Date('2026-12-27T14:00:00+05:30').getTime();

export function MockRsvpPopup({ user, isAdmin, canShow }: { user: AppUser; isAdmin: boolean; canShow: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [count, setCount] = useState<number | null>(null);
  const [registered, setRegistered] = useState<number | null>(null);

  // Ask only students who have not answered yet
  useEffect(() => {
    if (Date.now() >= TEST_START) return;
    // Ask only once per login: remember which sign-in has already seen the popup
    const key = `neet_rsvp_asked_${user.uid}`;
    const login = auth.currentUser?.metadata.lastSignInTime ?? 'seen';
    try { if (localStorage.getItem(key) === login) return; } catch { /* storage unavailable */ }
    let timer: number | undefined;
    let cancelled = false;
    getDoc(doc(db, COLLECTION, user.uid))
      .then((snap) => {
        if (cancelled || snap.exists()) return;
        timer = window.setTimeout(() => {
          setOpen(true);
        }, DELAY_MS);
      })
      .catch(console.error);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [user.uid]);

  const loadCount = () => {
    getCountFromServer(query(collection(db, COLLECTION), where('attending', '==', true)))
      .then((s) => setCount(s.data().count))
      .catch(console.error);
    getCountFromServer(collection(db, 'testRegistrations'))
      .then((s) => setRegistered(s.data().count))
      .catch(console.error);
  };

  useEffect(() => { if (isAdmin) void loadCount(); }, [isAdmin]);

  // Mark as asked only when the popup is really on screen
  useEffect(() => {
    if (!open || !canShow) return;
    try {
      localStorage.setItem(`neet_rsvp_asked_${user.uid}`, auth.currentUser?.metadata.lastSignInTime ?? 'seen');
    } catch { /* storage unavailable */ }
  }, [open, canShow, user.uid]);

  const answer = async (attending: boolean) => {
    setBusy(true);
    setError('');
    try {
      await setDoc(doc(db, COLLECTION, user.uid), {
        name: user.name, email: user.email, attending, answeredAt: serverTimestamp(),
      });
      setOpen(false);
      if (isAdmin) void loadCount();
    } catch (e) {
      console.error(e);
      setError('Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {isAdmin && canShow && (
        <button onClick={() => void loadCount()} className="fixed bottom-3 right-3 z-40 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg cursor-pointer">
          27 Dec: {registered ?? '…'} registered • {count ?? '…'} joining ↻
        </button>
      )}
      {open && canShow && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center text-slate-100 shadow-2xl">
            <div className="text-3xl mb-2">🎄</div>
            <h2 className="text-lg font-extrabold">Special Mock Test – 27 Dec</h2>
            <p className="text-sm text-slate-300 mt-2">2.00 pm to 5.15 pm. Will you be taking this test?</p>
            {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
            <div className="grid grid-cols-2 gap-2 mt-5">
              <button disabled={busy} onClick={() => void answer(true)} className="py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold disabled:opacity-50 cursor-pointer">Yes, I will</button>
              <button disabled={busy} onClick={() => void answer(false)} className="py-3 rounded-xl bg-slate-800 text-slate-200 text-sm font-bold disabled:opacity-50 cursor-pointer">No</button>
            </div>
            <button onClick={() => setOpen(false)} className="mt-3 text-xs text-slate-400 underline cursor-pointer">Ask me later</button>
          </div>
        </div>
      )}
    </>
  );
}
