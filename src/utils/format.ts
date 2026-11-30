import type { NcertClass } from '../types/app';

export const formatTime = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
};

export const formatDateTime = (d: Date | null | undefined): string =>
  d
    ? d.toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '-';

export const classLabel = (c: NcertClass): 'Class 11' | 'Class 12' => (c === 'class11' ? 'Class 11' : 'Class 12');

/** Escapes untrusted text before it is placed inside an HTML string. */
export const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[c];
  });
