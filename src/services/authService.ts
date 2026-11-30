import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type AuthError,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';

const EMAIL_KEY = 'neet_signin_email';
const NAME_KEY = 'neet_signin_name';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const onAuthChange = (cb: (user: User | null) => void) => onAuthStateChanged(auth, cb);

export async function signInWithGoogle(): Promise<void> {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (e) {
    const code = (e as AuthError).code;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, googleProvider);
      return;
    }
    throw e;
  }
}

/** Sends a real, single-use sign-in link to the address (replaces the old fake OTP). */
export async function sendLoginLink(email: string, name: string): Promise<void> {
  await sendSignInLinkToEmail(auth, email, {
    url: `${window.location.origin}${window.location.pathname}`,
    handleCodeInApp: true,
  });
  try {
    localStorage.setItem(EMAIL_KEY, email);
    localStorage.setItem(NAME_KEY, name);
  } catch { /* storage unavailable: user will be asked to re-enter the email */ }
}

export const isEmailLinkUrl = (): boolean => isSignInWithEmailLink(auth, window.location.href);

const read = (k: string): string | null => {
  try { return localStorage.getItem(k); } catch { return null; }
};
export const getPendingEmail = () => read(EMAIL_KEY);
export const getPendingName = () => read(NAME_KEY);
export const clearPendingName = () => { try { localStorage.removeItem(NAME_KEY); } catch { /* ignore */ } };

export const cleanLinkFromUrl = () =>
  window.history.replaceState({}, document.title, window.location.pathname);

export async function completeEmailLink(email: string): Promise<void> {
  const cred = await signInWithEmailLink(auth, email, window.location.href);
  try { localStorage.removeItem(EMAIL_KEY); } catch { /* ignore */ }
  cleanLinkFromUrl();
  const name = getPendingName();
  if (name && !cred.user.displayName) {
    try { await updateProfile(cred.user, { displayName: name }); } catch { /* non-fatal */ }
  }
}

export const signOutUser = () => signOut(auth);
