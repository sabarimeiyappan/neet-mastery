import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthError } from 'firebase/auth';
import * as authSvc from '../services/authService';
import * as dbSvc from '../services/db';
import type { AppUser } from '../types/app';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

const messageFor = (e: unknown): string => {
  switch ((e as AuthError)?.code) {
    case 'auth/invalid-action-code':
    case 'auth/expired-action-code':
      return 'This sign-in link is invalid or has expired. Please request a new one.';
    case 'auth/invalid-email': return 'That email address does not match the sign-in link.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed': return 'Network error. Check your connection and try again.';
    case 'auth/unauthorized-domain': return 'This domain is not authorised in Firebase → Authentication → Settings.';
    case 'auth/operation-not-allowed': return 'This sign-in method is not enabled in the Firebase console.';
    default: return 'Sign-in failed. Please try again.';
  }
};

export function useAuth() {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AppUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);
  const linkHandled = useRef(false);

  /* Firebase session → app user */
  useEffect(() => {
    return authSvc.onAuthChange(async (fb) => {
      if (!fb) { setUser(null); setIsAdmin(false); setStatus('signedOut'); return; }
      if (!fb.email || !fb.emailVerified) {
        setError('Your email address is not verified.');
        await authSvc.signOutUser();
        return;
      }
      try {
        const name = fb.displayName?.trim() || authSvc.getPendingName() || fb.email.split('@')[0];

        // Count a login only when Firebase reports a fresh sign-in, not on every page reload.
        const stamp = fb.metadata.lastSignInTime ?? '';
        const key = `neet_recorded_signin_${fb.uid}`;
        let recorded: string | null = null;
        try { recorded = localStorage.getItem(key); } catch { /* ignore */ }
        if (!stamp || recorded !== stamp) {
          await dbSvc.upsertUserProfile(fb.uid, name, fb.email);
          try { localStorage.setItem(key, stamp); } catch { /* ignore */ }
        }
        authSvc.clearPendingName();

        const admin = await dbSvc.checkIsAdmin(fb.uid);
        setUser({ uid: fb.uid, name, email: fb.email });
        setIsAdmin(admin);
        setError('');
        setStatus('signedIn');
      } catch (e) {
        console.error(e);
        setError('Could not load your profile. Check your connection and try again.');
        await authSvc.signOutUser();
      }
    });
  }, []);

  /* Returning from an email sign-in link */
  const finishLink = useCallback(async (email: string) => {
    setBusy(true);
    setError('');
    try {
      await authSvc.completeEmailLink(email.trim().toLowerCase());
      setNeedsEmailConfirm(false);
    } catch (e) {
      setError(messageFor(e));
      if ((e as AuthError)?.code !== 'auth/invalid-email') {
        setNeedsEmailConfirm(false);
        authSvc.cleanLinkFromUrl();
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (linkHandled.current) return;
    linkHandled.current = true;
    if (!authSvc.isEmailLinkUrl()) return;
    const stored = authSvc.getPendingEmail();
    if (stored) void finishLink(stored);
    else setNeedsEmailConfirm(true);
  }, [finishLink]);

  const signInGoogle = useCallback(async () => {
    setBusy(true);
    setError('');
    try { await authSvc.signInWithGoogle(); }
    catch (e) { setError(messageFor(e)); }
    finally { setBusy(false); }
  }, []);

  const sendEmailLink = useCallback(async (email: string, name: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean.includes('@') || !clean.includes('.')) { setError('Please enter a valid email address.'); return; }
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    setBusy(true);
    setError('');
    try {
      await authSvc.sendLoginLink(clean, name.trim().slice(0, 100));
      setLinkSentTo(clean);
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (user) await dbSvc.markLogout(user.uid).catch(() => undefined);
    await authSvc.signOutUser();
    setLinkSentTo(null);
  }, [user]);

  return {
    status, user, isAdmin, busy, error, linkSentTo, needsEmailConfirm,
    signInGoogle, sendEmailLink, confirmEmailForLink: finishLink, signOut,
    backToEmailEntry: () => { setLinkSentTo(null); setError(''); },
    clearError: () => setError(''),
  };
}

export type AuthApi = ReturnType<typeof useAuth>;
