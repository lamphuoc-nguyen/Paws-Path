/**
 * featureAnalytics.ts
 *
 * Counts clicks on the app's features for the admin "Feature usage" page.
 * Mark a control with `data-track="area.feature"` (lowercase, dotted) and every click on it is
 * counted; code paths that aren't a click can call `trackFeature` directly.
 * Clicks are counted in memory and sent in one small batch every few seconds, so tracking never
 * slows the game down. Guests aren't tracked: the endpoint needs a signed-in user.
 */

import apiClient from './apiClient';

const AUTH_STORAGE_KEY = 'pawpaths_auth';
const FLUSH_MS = 15_000;
const FEATURE_KEY = /^[a-z0-9_-]+(\.[a-z0-9_-]+){0,4}$/;

let pending = new Map<string, number>();
let installed = false;

function accessToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as { accessToken?: string }).accessToken ?? null : null;
  } catch {
    return null;
  }
}

/** Counts one use of `feature` (e.g. "lobby.nav.learn"). */
export function trackFeature(feature: string) {
  if (!FEATURE_KEY.test(feature) || feature.length > 64) return;
  pending.set(feature, (pending.get(feature) ?? 0) + 1);
}

function takeBatch() {
  if (pending.size === 0 || !accessToken()) return null;
  const clicks = [...pending].map(([feature, count]) => ({ feature, count }));
  pending = new Map();
  return { clicks };
}

function flush() {
  const batch = takeBatch();
  if (batch) apiClient.post('/analytics/clicks', batch).catch(() => {});
}

/** Last flush while the tab is closing: axios may be cut off, a keepalive fetch isn't. */
function flushOnExit() {
  const token = accessToken();
  const batch = takeBatch();
  if (!batch || !token) return;
  fetch(`${apiClient.defaults.baseURL}/analytics/clicks`, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(batch),
  }).catch(() => {});
}

/** Starts counting `[data-track]` clicks. Safe to call more than once. */
export function installFeatureTracking() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  // Capture phase: still counted when a handler stops propagation.
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('[data-track]');
      const key = el?.getAttribute('data-track');
      if (key) trackFeature(key);
    },
    true,
  );
  window.setInterval(flush, FLUSH_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushOnExit();
  });
  window.addEventListener('pagehide', flushOnExit);
}
