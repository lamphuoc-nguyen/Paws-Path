import { useSyncExternalStore } from 'react';

/**
 * Per-device UI theme preference (`classic` = Explorer's Brass & Parchment,
 * `winter` = Polar Aurora & Glacial Frost).
 *
 * Synced to `<html data-ui-theme="classic" | "winter">` so every HUD, Lobby,
 * Card, Modal, and Atmosphere layer switches cleanly with zero flicker.
 */

export type UiThemeId = 'classic' | 'winter';

export interface UiThemeMeta {
  id: UiThemeId;
  /** CSS swatch colors used by the Theme Selector preview cards. */
  swatches: readonly [string, string, string];
}

export const UI_THEMES: readonly UiThemeMeta[] = [
  {
    id: 'classic',
    swatches: ['#8c4d1f', '#f9ebc9', '#eab308'],
  },
  {
    id: 'winter',
    swatches: ['#0e2a54', '#eef7ff', '#38bdf8'],
  },
] as const;

const STORAGE_KEY = 'pawpaths_ui_theme';
const listeners = new Set<() => void>();

function readTheme(): UiThemeId {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === 'winter' ? 'winter' : 'classic';
  } catch {
    return 'classic';
  }
}

let currentTheme: UiThemeId = readTheme();
let changeCount = 0;

function applyThemeToDom(theme: UiThemeId) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.uiTheme = theme;
}

applyThemeToDom(currentTheme);

export function getUiTheme(): UiThemeId {
  return currentTheme;
}

export function getUiThemeChangeCount(): number {
  return changeCount;
}

export function setUiTheme(theme: UiThemeId): void {
  if (theme === currentTheme) return;
  currentTheme = theme;
  changeCount += 1;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // preference only
  }
  applyThemeToDom(theme);
  listeners.forEach((l) => l());
}

/** React hook returning `[theme, setTheme]` synced across all tabs/components. */
export function useUiTheme(): [UiThemeId, (theme: UiThemeId) => void] {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getUiTheme,
    (): UiThemeId => 'classic',
  );
  return [theme, setUiTheme];
}

/** Increments every time the player switches themes (triggers one-shot frost/gold shimmer). */
export function useUiThemeChangeCount(): number {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getUiThemeChangeCount,
    () => 0,
  );
}
