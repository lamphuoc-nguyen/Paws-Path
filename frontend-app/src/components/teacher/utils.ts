export type StudentStatusKey = 'active' | 'pending' | 'needsReview' | 'inactive' | 'other';

/** Backend sends 'ACTIVE' / 'PENDING' / 'Needs Review' ... normalise to a translation key. */
export function normalizeStatus(status?: string | null): StudentStatusKey {
  const s = (status ?? 'ACTIVE').toLowerCase().replace(/[\s_-]/g, '');
  if (s === 'active') return 'active';
  if (s === 'pending') return 'pending';
  if (s === 'needsreview' || s === 'needsattention') return 'needsReview';
  if (s === 'inactive') return 'inactive';
  return 'other';
}

export function initials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase();
  return letters || '?';
}

/** Pull a server-provided message out of an axios-like error, else use the fallback. */
export function apiMessage(error: unknown, fallback: string): string {
  const message = (error as { response?: { data?: { message?: unknown } } } | null)?.response?.data?.message;
  return typeof message === 'string' && message.trim() ? message : fallback;
}

/** Whole days from today (local midnight) until the given date. Negative if past. */
export function daysUntil(dateStr: string): number {
  const due = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}
