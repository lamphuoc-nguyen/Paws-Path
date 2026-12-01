import { useSyncExternalStore } from 'react';
import apiClient from '../services/apiClient';
import { isSoundEnabled } from './uiSound';

/**
 * Mai's 3-Tier Bilingual Voice Engine (`vi-VN` & `en-US`).
 *
 * Tier 1 — Backend Gemini Neural TTS (`POST /api/ai/tts`, voice "Aoede", cached in memory)
 *   for studio-quality natural Vietnamese & English speech in every browser.
 * Tier 2 — Browser Web Speech API (`window.speechSynthesis`) with Chromium Windows fixes:
 *   async `voiceschanged` wait, no sync `cancel()->speak()` silent-drop race, `resume()`
 *   unblock, GC utterance pin, and stuck-engine watchdog.
 * Tier 3 — Audible, warm 2-formant vowel & Vietnamese-tone character voice (Web Audio API),
 *   unlocked on first user gesture so Mai is NEVER silent even on Windows Chrome without a
 *   Vietnamese voice pack or backend restart.
 */

export type MaiVoiceEmotion =
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'idle'
  | 'smile'
  | 'starry'
  | 'amazed'
  | 'cheer'
  | 'cozy';

export interface SpeakOptions {
  /** Emotion tuning Mai's pitch & cadence. */
  emotion?: MaiVoiceEmotion | string;
  /** Preferred UI language hint (`'vi'` or `'en'`). Auto-overridden when text contains Vietnamese diacritics. */
  langHint?: string;
  /** Identifies which UI widget owns the active utterance (`'npc-chat'`, `'tutorial'`, `'field-guide'`). */
  sourceId?: string;
  /** When true (explicit click on "Listen / Replay"), speaks even if Mai's auto-voice switch is off (still honors global mute). */
  force?: boolean;
}

// ── Per-device preference (Settings + Mai's Dialogue Box) ─────────────────────
const STORAGE_KEY = 'pawpaths_mai_voice';
const prefListeners = new Set<() => void>();

function readVoicePref(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

let voiceEnabled = readVoicePref();

export function isMaiVoiceEnabled(): boolean {
  return voiceEnabled;
}

export function setMaiVoiceEnabled(on: boolean): void {
  voiceEnabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // preference only
  }
  if (!on) stopMaiVoice();
  prefListeners.forEach((l) => l());
}

export function useMaiVoiceEnabled(): [boolean, (on: boolean) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      prefListeners.add(cb);
      return () => prefListeners.delete(cb);
    },
    isMaiVoiceEnabled,
    () => true,
  );
  return [value, setMaiVoiceEnabled];
}

// ── Reactive speaking state (drives MaiPuppet lip-sync & waveform glow) ───────
export interface MaiSpeakingState {
  speaking: boolean;
  sourceId: string | null;
}

let speakingState: MaiSpeakingState = { speaking: false, sourceId: null };
const speakListeners = new Set<() => void>();

function setSpeakingState(speaking: boolean, sourceId: string | null) {
  if (speakingState.speaking === speaking && speakingState.sourceId === sourceId) return;
  speakingState = { speaking, sourceId };
  speakListeners.forEach((l) => l());
}

export function useMaiSpeaking(): MaiSpeakingState {
  return useSyncExternalStore(
    (cb) => {
      speakListeners.add(cb);
      return () => speakListeners.delete(cb);
    },
    () => speakingState,
    () => ({ speaking: false, sourceId: null }),
  );
}

// ── AudioContext unlock on first user interaction ─────────────────────────────
let sharedAudioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') void sharedAudioCtx.resume().catch(() => undefined);
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    ensureAudioContext();
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

// ── Speech engine internals ───────────────────────────────────────────────────
const VI_DIACRITICS =
  /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

const PROSODY: Record<string, { pitch: number; rate: number }> = {
  happy: { pitch: 1.12, rate: 1.04 },
  cheer: { pitch: 1.15, rate: 1.06 },
  starry: { pitch: 1.14, rate: 1.04 },
  smile: { pitch: 1.1, rate: 1.02 },
  surprised: { pitch: 1.18, rate: 1.07 },
  amazed: { pitch: 1.16, rate: 1.05 },
  thinking: { pitch: 1.04, rate: 0.96 },
  cozy: { pitch: 1.07, rate: 0.98 },
  idle: { pitch: 1.09, rate: 1.01 },
};

const VI_PREFERRED = ['hoaimy', 'google tiếng việt', 'linh', 'mai', 'lan', 'natural', 'online'];
const VI_AVOID = ['namminh', 'male'];
const EN_PREFERRED = ['ana', 'aria', 'jenny', 'samantha', 'ava', 'zira', 'google us english', 'google uk english female', 'natural', 'online'];
const EN_AVOID = ['david', 'mark', 'guy', 'christopher', 'daniel', 'steffan', 'eric', 'roger', 'george', 'male'];

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeRunId = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let pendingTimers: number[] = [];

// Backend Gemini TTS cache & availability cooldown
const ttsBlobCache = new Map<string, string>();
let backendTtsState: 'unknown' | 'ok' | 'missing' = 'unknown';
let backendRetryAfter = 0;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) cachedVoices = list;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

function waitForVoices(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
  const existing = refreshVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve([]);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChanged);
      resolve(refreshVoices());
    };
    const onChanged = () => {
      if (refreshVoices().length > 0) finish();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onChanged);
    const id = window.setTimeout(finish, timeoutMs);
    pendingTimers.push(id);
  });
}

/**
 * Detects whether a line is genuinely Vietnamese or English.
 * English lines often start with "Xin chào!" or mention Vietnamese words like "Áo Dài" / "Hà Nội",
 * so a single diacritic must NOT force an entire English sentence into a `vi-VN` voice.
 */
function detectLang(text: string, langHint?: string): 'vi' | 'en' {
  const words = text
    .replace(/[^a-zA-ZÀ-ỹ\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const viWords = words.filter((w) => VI_DIACRITICS.test(w)).length;
  const viRatio = words.length > 0 ? viWords / words.length : 0;

  // Strongly Vietnamese text (e.g., 2+ diacritic words making up >=22% of the message) -> always 'vi'.
  if (viWords >= 2 && viRatio >= 0.22) return 'vi';
  // Short 1-3 word Vietnamese utterance like "Xin chào!" or "Đúng rồi!"
  if (words.length <= 3 && viWords >= 1) return 'vi';
  // Respect UI language hint when text has no strong counter-signal.
  if (langHint?.toLowerCase().startsWith('vi') && viWords >= 1) return 'vi';
  if (langHint?.toLowerCase().startsWith('vi') && words.length <= 4) return 'vi';
  return 'en';
}

function pickBestVoice(voices: SpeechSynthesisVoice[], lang: 'vi' | 'en'): SpeechSynthesisVoice | null {
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (matching.length === 0) return null;

  const preferred = lang === 'vi' ? VI_PREFERRED : EN_PREFERRED;
  const avoid = lang === 'vi' ? VI_AVOID : EN_AVOID;

  let best: SpeechSynthesisVoice = matching[0];
  let bestScore = -999;

  for (const voice of matching) {
    const name = voice.name.toLowerCase();
    let score = 0;
    preferred.forEach((kw, idx) => {
      if (name.includes(kw)) score += 30 - idx * 2;
    });
    for (const bad of avoid) {
      if (name.includes(bad)) score -= 45;
    }
    if (name.includes('natural')) score += 20;
    if (name.includes('female') || name.includes('nữ')) score += 12;
    if (lang === 'en' && voice.lang.toLowerCase() === 'en-us') score += 6;
    if (lang === 'vi' && voice.lang.toLowerCase() === 'vi-vn') score += 6;
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }
  return best;
}

/** Strips emojis & markdown and expands geography units for clean pronunciation. */
function cleanForSpeech(raw: string, lang: 'vi' | 'en'): string {
  return raw
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[*_`~#<>]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/km²/gi, lang === 'vi' ? ' ki-lô-mét vuông' : ' square kilometers')
    .replace(/°C/g, lang === 'vi' ? ' độ C' : ' degrees Celsius')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text: string): string[] {
  const rawParts = text.match(/[^.!?…]+[.!?…]*/g) ?? [text];
  const chunks: string[] = [];
  let buf = '';
  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (buf && buf.length + trimmed.length + 1 > 175) {
      chunks.push(buf);
      buf = trimmed;
    } else {
      buf = buf ? `${buf} ${trimmed}` : trimmed;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function clearPendingTimers() {
  for (const id of pendingTimers) window.clearTimeout(id);
  pendingTimers = [];
}

// ── Tier 3: Warm 2-Formant Vowel & Vietnamese-Tone Character Voice ────────────

function vowelFormants(word: string): [number, number] {
  const w = word.toLowerCase();
  if (/[iíìỉĩịyýỳỷỹỵ]/.test(w)) return [320, 2350];
  if (/[eéèẻẽẹêếềểễệ]/.test(w)) return [520, 1950];
  if (/[uúùủũụưứừửữự]/.test(w)) return [360, 920];
  if (/[oóòỏõọôốồổỗộơớờởỡợ]/.test(w)) return [500, 1050];
  return [740, 1280]; // 'a' open warm vowel
}

function vietnameseToneContour(word: string): [number, number] {
  const w = word.toLowerCase();
  if (/[áắấéếíóốớúứý]/.test(w)) return [1.0, 1.24]; // sắc — bright rising
  if (/[àằầèềìòồờùừỳ]/.test(w)) return [0.95, 0.84]; // huyền — gentle falling
  if (/[ảẳẩẻểỉỏổởủửỷ]/.test(w)) return [0.88, 1.06]; // hỏi — dipping rise
  if (/[ãẵẫẽễĩõỗỡũữỹ]/.test(w)) return [0.96, 1.22]; // ngã — crisp high rise
  if (/[ạặậẹệịọộợụựỵ]/.test(w)) return [0.86, 0.78]; // nặng — soft low drop
  if (word.endsWith('?')) return [1.0, 1.18];
  if (word.endsWith('!')) return [1.08, 1.16];
  return [1.0, 1.03]; // ngang — level
}

function playCharacterVoice(text: string, emotion: string, runId: number, sourceId: string | null) {
  const ctx = ensureAudioContext();
  if (!ctx) {
    if (runId === activeRunId) setSpeakingState(false, null);
    return;
  }

  const prosody = PROSODY[emotion] ?? PROSODY.idle;
  const baseHz = 340 * prosody.pitch;
  const words = text.split(/\s+/).filter(Boolean).slice(0, 22);
  const stepMs = Math.round(115 / prosody.rate);

  setSpeakingState(true, sourceId);

  words.forEach((word, idx) => {
    const tId = window.setTimeout(() => {
      if (runId !== activeRunId) return;
      try {
        if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
        const now = ctx.currentTime;
        const [f1, f2] = vowelFormants(word);
        const [startMul, endMul] = vietnameseToneContour(word);
        const melodicOffset = ((word.charCodeAt(0) + idx * 5) % 5) * 0.032 - 0.06;
        const pitchStart = baseHz * (startMul + melodicOffset);
        const pitchEnd = baseHz * (endMul + melodicOffset);

        // Warm glottal sawtooth+triangle blend filtered through 2 vowel formants
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(pitchStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(180, pitchEnd), now + 0.085);

        const filt1 = ctx.createBiquadFilter();
        filt1.type = 'bandpass';
        filt1.frequency.setValueAtTime(f1, now);
        filt1.Q.setValueAtTime(3.2, now);

        const filt2 = ctx.createBiquadFilter();
        filt2.type = 'bandpass';
        filt2.frequency.setValueAtTime(f2, now);
        filt2.Q.setValueAtTime(4.0, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.016);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);

        osc.connect(filt1);
        osc.connect(filt2);
        filt1.connect(gain);
        filt2.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.11);
      } catch {
        // Ignore audio scheduling errors
      }
    }, idx * stepMs);
    pendingTimers.push(tId);
  });

  const endId = window.setTimeout(() => {
    if (runId === activeRunId) setSpeakingState(false, null);
  }, words.length * stepMs + 160);
  pendingTimers.push(endId);
}

// ── Tier 2: Chromium-safe Web Speech API ──────────────────────────────────────

function speakWithBrowserTts(
  clean: string,
  lang: 'vi' | 'en',
  emotion: string,
  voice: SpeechSynthesisVoice | null,
  runId: number,
  sourceId: string | null,
) {
  const synth = window.speechSynthesis;
  const prosody = PROSODY[emotion] ?? PROSODY.idle;
  const chunks = splitSentences(clean);
  if (chunks.length === 0) {
    if (runId === activeRunId) setSpeakingState(false, null);
    return;
  }

  let index = 0;
  let startedAny = false;

  const speakNext = () => {
    if (runId !== activeRunId) return;
    if (index >= chunks.length) {
      if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
      setSpeakingState(false, null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = lang === 'vi' ? 'vi-VN' : 'en-US';
    if (voice) utterance.voice = voice;
    utterance.pitch = prosody.pitch;
    utterance.rate = prosody.rate;
    utterance.volume = 0.95;
    activeUtterance = utterance;

    // Watchdog: if Chromium/SAPI silently stalls on chunk 0, fall back cleanly to character voice.
    let watchdogId: number | null = null;
    if (index === 0) {
      watchdogId = window.setTimeout(() => {
        if (runId === activeRunId && !startedAny) {
          try {
            synth.cancel();
          } catch {
            // ignore
          }
          if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
          playCharacterVoice(clean, emotion, runId, sourceId);
        }
      }, 1200);
      pendingTimers.push(watchdogId);
    }

    utterance.onstart = () => {
      startedAny = true;
      if (watchdogId !== null) window.clearTimeout(watchdogId);
      if (runId === activeRunId) setSpeakingState(true, sourceId);
    };
    utterance.onend = () => {
      if (watchdogId !== null) window.clearTimeout(watchdogId);
      if (runId !== activeRunId) return;
      index += 1;
      speakNext();
    };
    utterance.onerror = () => {
      if (watchdogId !== null) window.clearTimeout(watchdogId);
      if (runId !== activeRunId) return;
      if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
      if (!startedAny) {
        playCharacterVoice(clean, emotion, runId, sourceId);
      } else {
        setSpeakingState(false, null);
      }
    };

    try {
      if (synth.paused) synth.resume();
      synth.speak(utterance);
    } catch {
      if (watchdogId !== null) window.clearTimeout(watchdogId);
      if (runId === activeRunId) playCharacterVoice(clean, emotion, runId, sourceId);
    }
  };

  setSpeakingState(true, sourceId);
  // Defer slightly after any prior cancel() so Chromium on Windows doesn't silently drop speak().
  const startId = window.setTimeout(() => {
    if (runId === activeRunId) speakNext();
  }, 60);
  pendingTimers.push(startId);
}

// ── Tier 1: Backend Gemini Studio Neural TTS (/api/ai/tts) ────────────────────

async function tryBackendGeminiTts(
  clean: string,
  lang: 'vi' | 'en',
  emotion: string,
  runId: number,
  sourceId: string | null,
  force = false,
): Promise<'played' | 'blocked' | 'unavailable'> {
  if (!force && backendTtsState === 'missing') return 'unavailable';
  if (!force && Date.now() < backendRetryAfter) return 'unavailable';

  const cacheKey = `${lang}|${emotion}|${clean}`;
  let blobUrl = ttsBlobCache.get(cacheKey);

  if (!blobUrl) {
    const controller = new AbortController();
    activeAbort = controller;
    try {
      const response = await apiClient.post<Blob>(
        '/ai/tts',
        { text: clean.slice(0, 580), lang, emotion },
        { responseType: 'blob', timeout: 12000, signal: controller.signal },
      );
      if (runId !== activeRunId) return 'played';
      const blob = response.data;
      if (!blob || blob.size < 100) {
        console.warn('[MaiVoice] /api/ai/tts returned empty/tiny blob:', blob?.size, blob?.type);
        return 'unavailable';
      }
      blobUrl = URL.createObjectURL(blob);
      if (ttsBlobCache.size >= 40) {
        const oldest = ttsBlobCache.keys().next().value;
        if (oldest) {
          const oldUrl = ttsBlobCache.get(oldest);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          ttsBlobCache.delete(oldest);
        }
      }
      ttsBlobCache.set(cacheKey, blobUrl);
      backendTtsState = 'ok';
    } catch (err: unknown) {
      if (controller.signal.aborted || runId !== activeRunId) return 'played';
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404 || status === 405) {
        backendTtsState = 'missing';
        console.warn('[MaiVoice] Backend /api/ai/tts endpoint not found (404). Rebuild/restart backend-service to enable neural voice.');
      } else {
        // Transient failure (timeout, 429, 503 missing GEMINI_API_KEY, network): retry after 45s instead of permanent lockout.
        backendRetryAfter = Date.now() + 45_000;
        console.warn(`[MaiVoice] Backend /api/ai/tts unavailable (status=${status ?? 'network/timeout'}); falling back to browser voice.`);
      }
      return 'unavailable';
    } finally {
      if (activeAbort === controller) activeAbort = null;
    }
  }

  if (runId !== activeRunId) return 'played';

  return new Promise<'played' | 'blocked' | 'unavailable'>((resolve) => {
    const audio = new Audio(blobUrl);
    audio.volume = 0.95;
    activeAudioEl = audio;

    audio.onplay = () => {
      if (runId === activeRunId) setSpeakingState(true, sourceId);
    };
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (runId === activeRunId) setSpeakingState(false, null);
      resolve('played');
    };
    audio.onerror = () => {
      console.warn('[MaiVoice] HTMLAudioElement failed to decode /api/ai/tts WAV:', audio.error?.code, audio.error?.message);
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve('unavailable');
    };

    void audio.play().catch((playErr: unknown) => {
      if (activeAudioEl === audio) activeAudioEl = null;
      const name = (playErr as { name?: string })?.name;
      if (name === 'NotAllowedError') {
        console.warn('[MaiVoice] Autoplay blocked until user click; click Mai\'s Listen button to hear her.');
        if (runId === activeRunId) setSpeakingState(false, null);
        resolve('blocked');
      } else {
        console.warn('[MaiVoice] audio.play() failed:', playErr);
        resolve('unavailable');
      }
    });
  });
}

/** Immediately stops anything Mai is currently saying across all tiers. */
export function stopMaiVoice(): void {
  activeRunId += 1;
  clearPendingTimers();
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
  setSpeakingState(false, null);
}

/**
 * Speaks a line as Mai using the best available voice tier:
 *   1. Backend Gemini Studio TTS (`Aoede` natural Vietnamese & English)
 *   2. Browser Neural Web Speech API (fixed for Chromium Windows)
 *   3. Warm 2-formant vowel & Vietnamese-tone character voice (always audible)
 */
export function speakAsMai(rawText: string, options: SpeakOptions = {}): boolean {
  if (typeof window === 'undefined') return false;
  if (!isSoundEnabled()) return false;
  if (!options.force && !voiceEnabled) return false;

  const lang = detectLang(rawText, options.langHint);
  const clean = cleanForSpeech(rawText, lang);
  if (!clean) return false;

  ensureAudioContext();
  stopMaiVoice();
  const runId = ++activeRunId;
  const sourceId = options.sourceId ?? 'mai';
  const emotion = options.emotion ?? 'idle';

  setSpeakingState(true, sourceId);

  void (async () => {
    // Tier 1: Try Gemini Studio Neural Voice via backend `/api/ai/tts`
    const studioResult = await tryBackendGeminiTts(clean, lang, emotion, runId, sourceId, Boolean(options.force));
    if (studioResult === 'played' || studioResult === 'blocked' || runId !== activeRunId) return;

    // Tier 2: Browser Web Speech API (if a matching language voice exists on this device)
    const hasSpeechApi = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    if (hasSpeechApi) {
      const voices = await waitForVoices(350);
      if (runId !== activeRunId) return;
      const voice = pickBestVoice(voices, lang);
      if (voice) {
        speakWithBrowserTts(clean, lang, emotion, voice, runId, sourceId);
        return;
      }
      if (lang === 'vi') {
        console.warn('[MaiVoice] No vi-VN browser voice found (Chrome on Windows does not bundle Vietnamese voices by default). Using Edge or configuring backend GEMINI_API_KEY enables natural Vietnamese speech.');
      }
    }

    // Tier 3: Audible, warm vowel-formant & Vietnamese-tone character voice
    if (runId === activeRunId) {
      playCharacterVoice(clean, emotion, runId, sourceId);
    }
  })();

  return true;
}
