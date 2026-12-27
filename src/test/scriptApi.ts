// Talks to the Google Apps Script web app (grading, emails, results).
export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzR9jHVMub_rEfLnufUYABXhh7HiGkWJXm1dJHbO8k_5yO3RpE1MHuRD9zMcrpBCnnWlA/exec';
export const SCRIPT_TOKEN = 'neet-dec27';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface ResultRow {
  h: string;       // hash of the email (the email itself is never published)
  r: number;       // rank
  n: string;       // short name, e.g. "Priya K."
  s: number;       // score
  c: number;       // correct
  w: number;       // wrong
  k: number;       // unattempted
  p: number[];     // marks in Physics, Chemistry, Botany, Zoology
}
export interface ResultsPayload {
  published: boolean;
  at?: string;
  total?: number;
  avg?: number;
  maxScore?: number;
  top?: ResultRow[];
  all?: ResultRow[];
}

export async function emailHash(email: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase()));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

export async function fetchResults(): Promise<ResultsPayload> {
  const res = await fetch(`${SCRIPT_URL}?action=results&t=${Date.now()}`);
  return (await res.json()) as ResultsPayload;
}

async function checkReceived(h: string): Promise<boolean> {
  const res = await fetch(`${SCRIPT_URL}?action=check&h=${h}&t=${Date.now()}`);
  const j = (await res.json()) as { received?: boolean };
  return !!j.received;
}

export interface SubmissionPayload {
  name: string;
  email: string;
  answers: string;
  violations: number;
  reason: string;
  startedAt: number;
}

/**
 * Sends the answer sheet to the grading sheet. The server ignores duplicates,
 * so it is safe to retry. The answer sheet is already saved in Firestore, so a failure here is not fatal.
 */
export async function deliverSubmission(p: SubmissionPayload): Promise<boolean> {
  const h = await emailHash(p.email);
  for (let i = 0; i < 6; i++) {
    fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'submit', token: SCRIPT_TOKEN, ...p }),
    }).catch(() => undefined);
    await sleep(3000);
    try { if (await checkReceived(h)) return true; } catch { /* cannot read the reply: keep retrying a few times */ }
  }
  return false;
}
