import { useEffect, useState } from 'react';
import {
  subscribeAllFeedback, subscribeAllUsers, subscribeAppConfig,
  subscribeAttempts, subscribeMyFeedback,
} from '../services/db';
import type { AppConfig, FeedbackRecord, TestAttemptRecord, UserProfile } from '../types/app';

const logErr = (label: string) => (e: Error) => console.error(`[${label}]`, e);

export function useAttempts(uid?: string) {
  const [attempts, setAttempts] = useState<TestAttemptRecord[]>([]);
  useEffect(() => {
    if (!uid) { setAttempts([]); return; }
    return subscribeAttempts(uid, setAttempts, logErr('attempts'));
  }, [uid]);
  return attempts;
}

export function useMyFeedback(uid?: string) {
  const [feedback, setFeedback] = useState<FeedbackRecord | null>(null);
  useEffect(() => {
    if (!uid) { setFeedback(null); return; }
    return subscribeMyFeedback(uid, setFeedback, logErr('feedback'));
  }, [uid]);
  return feedback;
}

export function useAppConfig(enabled: boolean) {
  const [config, setConfig] = useState<AppConfig>({ announcement: '', maintenance: false });
  useEffect(() => {
    if (!enabled) return;
    return subscribeAppConfig(setConfig, logErr('appConfig'));
  }, [enabled]);
  return config;
}

/** Admin-only live data. Only subscribes while the admin panel is open. */
export function useAdminData(enabled: boolean) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled) return;
    const onErr = (e: Error) => {
      console.error('[admin]', e);
      setError(
        e.message.includes('permission')
          ? 'Permission denied. Make sure /admins/<your-uid> exists in Firestore and the rules are published.'
          : e.message,
      );
    };
    const offU = subscribeAllUsers(setUsers, onErr);
    const offF = subscribeAllFeedback(setFeedback, onErr);
    return () => { offU(); offF(); };
  }, [enabled]);

  return { users, feedback, error };
}
