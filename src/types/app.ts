import type { NEETSubject } from './neet';

export type Tab = 'dashboard' | 'assessment' | 'feedback';
export type NcertClass = 'class11' | 'class12';
export type ToastType = 'success' | 'error' | 'info';
export type Notify = (message: string, type?: ToastType) => void;

export interface AppUser {
  uid: string;
  name: string;
  email: string;
}

export interface TestAttemptRecord {
  id: string;
  subject: NEETSubject;
  chapter: string;
  score: number;
  totalScore: number;
  accuracy: number;
  correct: number;
  wrong: number;
  skipped: number;
  timeSpentSeconds: number;
  weakAreas: string[];
  actionTips: string[];
  createdAt: Date | null;
}

export type NewAttempt = Omit<TestAttemptRecord, 'id' | 'createdAt'>;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt: Date | null;
  lastLoginAt: Date | null;
  lastSeenAt: Date | null;
  lastLogoutAt: Date | null;
  loginCount: number;
  totalMinutes: number;
  testsTaken: number;
  lastSubject: string;
  lastScore: number;
  lastAccuracy: number;
}

export interface FeedbackRecord {
  uid: string;
  name: string;
  email: string;
  message: string;
  reply: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  repliedAt: Date | null;
}

export interface AppConfig {
  announcement: string;
  maintenance: boolean;
}
