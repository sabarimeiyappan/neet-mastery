import {
  collection, doc, getDoc, increment, limit, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch,
  type DocumentData, type QueryDocumentSnapshot, type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  AppConfig, FeedbackRecord, NewAttempt, TestAttemptRecord, UserProfile,
} from '../types/app';

type ErrCb = (e: Error) => void;

const toDate = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : null);
const num = (v: unknown): number => (typeof v === 'number' ? v : 0);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

/* ───────────── Users ───────────── */

export async function checkIsAdmin(uid: string): Promise<boolean> {
  try {
    return (await getDoc(doc(db, 'admins', uid))).exists();
  } catch {
    return false;
  }
}

/** Creates the profile on first login, otherwise bumps login stats. */
export async function upsertUserProfile(uid: string, name: string, email: string): Promise<void> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      name, email,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      lastSeenAt: serverTimestamp(),
      loginCount: 1, totalMinutes: 0, testsTaken: 0,
      lastSubject: '', lastScore: 0, lastAccuracy: 0,
    });
  } else {
    await updateDoc(ref, {
      name,
      lastLoginAt: serverTimestamp(),
      lastSeenAt: serverTimestamp(),
      loginCount: increment(1),
    });
  }
}

export const heartbeat = (uid: string) =>
  updateDoc(doc(db, 'users', uid), { lastSeenAt: serverTimestamp(), totalMinutes: increment(1) });

export const markLogout = (uid: string) =>
  updateDoc(doc(db, 'users', uid), { lastLogoutAt: serverTimestamp() });

const mapUser = (d: QueryDocumentSnapshot<DocumentData>): UserProfile => {
  const x = d.data({ serverTimestamps: 'estimate' });
  return {
    uid: d.id, name: str(x.name), email: str(x.email),
    createdAt: toDate(x.createdAt), lastLoginAt: toDate(x.lastLoginAt),
    lastSeenAt: toDate(x.lastSeenAt), lastLogoutAt: toDate(x.lastLogoutAt),
    loginCount: num(x.loginCount), totalMinutes: num(x.totalMinutes),
    testsTaken: num(x.testsTaken), lastSubject: str(x.lastSubject),
    lastScore: num(x.lastScore), lastAccuracy: num(x.lastAccuracy),
  };
};

export const subscribeAllUsers = (cb: (u: UserProfile[]) => void, onErr: ErrCb): Unsubscribe =>
  onSnapshot(
    query(collection(db, 'users'), orderBy('lastLoginAt', 'desc'), limit(300)),
    (s) => cb(s.docs.map(mapUser)),
    onErr,
  );

/* ───────────── Attempts ───────────── */

export async function saveAttempt(uid: string, a: NewAttempt): Promise<void> {
  const attemptRef = doc(collection(db, 'users', uid, 'attempts'));
  const batch = writeBatch(db);
  batch.set(attemptRef, { ...a, createdAt: serverTimestamp() });
  batch.update(doc(db, 'users', uid), {
    testsTaken: increment(1),
    lastSubject: `${a.subject}: ${a.chapter}`.slice(0, 150),
    lastScore: a.score,
    lastAccuracy: a.accuracy,
    lastSeenAt: serverTimestamp(),
  });
  await batch.commit();
}

export const subscribeAttempts = (
  uid: string, cb: (a: TestAttemptRecord[]) => void, onErr: ErrCb,
): Unsubscribe =>
  onSnapshot(
    query(collection(db, 'users', uid, 'attempts'), orderBy('createdAt', 'desc'), limit(50)),
    (s) =>
      cb(
        s.docs.map((d) => {
          const x = d.data({ serverTimestamps: 'estimate' });
          return {
            id: d.id,
            subject: x.subject, chapter: str(x.chapter),
            score: num(x.score), totalScore: num(x.totalScore), accuracy: num(x.accuracy),
            correct: num(x.correct), wrong: num(x.wrong), skipped: num(x.skipped),
            timeSpentSeconds: num(x.timeSpentSeconds),
            weakAreas: Array.isArray(x.weakAreas) ? x.weakAreas : [],
            actionTips: Array.isArray(x.actionTips) ? x.actionTips : [],
            createdAt: toDate(x.createdAt),
          } as TestAttemptRecord;
        }),
      ),
    onErr,
  );

/* ───────────── Feedback ───────────── */

const mapFeedback = (id: string, x: DocumentData): FeedbackRecord => ({
  uid: id, name: str(x.name), email: str(x.email), message: str(x.message), reply: str(x.reply),
  createdAt: toDate(x.createdAt), updatedAt: toDate(x.updatedAt), repliedAt: toDate(x.repliedAt),
});

export async function submitFeedback(uid: string, name: string, email: string, message: string): Promise<void> {
  const ref = doc(db, 'feedback', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { message, name, updatedAt: serverTimestamp() });
  } else {
    await setDoc(ref, { uid, name, email, message, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
}

export const subscribeMyFeedback = (
  uid: string, cb: (f: FeedbackRecord | null) => void, onErr: ErrCb,
): Unsubscribe =>
  onSnapshot(
    doc(db, 'feedback', uid),
    (s) => cb(s.exists() ? mapFeedback(s.id, s.data({ serverTimestamps: 'estimate' })) : null),
    onErr,
  );

export const subscribeAllFeedback = (cb: (f: FeedbackRecord[]) => void, onErr: ErrCb): Unsubscribe =>
  onSnapshot(
    collection(db, 'feedback'),
    (s) => cb(s.docs.map((d) => mapFeedback(d.id, d.data({ serverTimestamps: 'estimate' })))),
    onErr,
  );

export const replyToFeedback = (uid: string, reply: string) =>
  updateDoc(doc(db, 'feedback', uid), { reply, repliedAt: serverTimestamp() });

/* ───────────── Global config (announcement / maintenance) ───────────── */

const configRef = () => doc(db, 'appConfig', 'global');

export const subscribeAppConfig = (cb: (c: AppConfig) => void, onErr: ErrCb): Unsubscribe =>
  onSnapshot(
    configRef(),
    (s) => {
      const x = s.data() ?? {};
      cb({ announcement: str(x.announcement), maintenance: x.maintenance === true });
    },
    onErr,
  );

export const setAnnouncement = (announcement: string) =>
  setDoc(configRef(), { announcement, updatedAt: serverTimestamp() }, { merge: true });

export const setMaintenance = (maintenance: boolean) =>
  setDoc(configRef(), { maintenance, updatedAt: serverTimestamp() }, { merge: true });

