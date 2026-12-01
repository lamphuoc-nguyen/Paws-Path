import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AudioLines, Volume2, VolumeX } from 'lucide-react';

import type { MaiEmotion, TutorialStep } from '../../config/tutorial';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { speakAsMai, stopMaiVoice, useMaiSpeaking, useMaiVoiceEnabled } from '../../utils/maiVoice';

/** Mai's chibi sprites: frames 1-3 talk, 4-7 are expressions (same as NPCDialogueBox). */
const EMOTION_FRAME: Record<MaiEmotion, number> = { happy: 4, surprised: 5, thinking: 6, idle: 7 };
const sprite = (frame: number) => `/images/AI/CHIBI_${frame}.png`;

const DIM = 'rgba(9, 15, 67, 0.6)';
/** Space kept around the highlighted control. */
const PAD = 8;
const GAP = 14;
const BUBBLE_MAX = 440;
/** Roughly how tall the bubble is, to decide whether it fits above or below the target. */
const BUBBLE_ROOM = 250;

type Rect = { top: number; left: number; width: number; height: number };

/** The first element matching `selector` that is actually on screen. */
function findTarget(selector: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') return el;
  }
  return null;
}

function sameRect(a: Rect | null, b: Rect | null) {
  return a === b || (!!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height);
}

/** Types Mai's line out (instantly with reduced motion); `complete` shows the rest at once. */
function useTypewriter(text: string, suppressBlip: boolean) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(reduce ? text.length : 0);
    if (reduce) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setShown(i);
      if (!suppressBlip && i % 3 === 0 && text[i - 1] !== ' ') playSfx('talk', 0.12);
      if (i >= text.length) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, [text, suppressBlip]);
  return { typed: text.slice(0, shown), done: shown >= text.length, complete: () => setShown(text.length) };
}

type Props = {
  step: TutorialStep;
  number: number;
  total: number;
  onNext: () => void;
  onSkip: () => void;
  /** Last step's button. */
  onFinish: () => void;
};

/**
 * Mai's guided tour: dims the screen around the control she talks about, with her portrait and a
 * visual-novel speech bubble. Info steps block the rest of the screen; action steps leave the
 * highlighted control (or, with no target, the whole map) usable so the player can do it. Every
 * step can be skipped, after one confirmation.
 */
export default function TutorialOverlay({ step, number, total, onNext, onSkip, onFinish }: Props) {
  const { t, i18n } = useTranslation('tutorial');
  const { t: tNpc } = useTranslation('npc');
  const titleId = useId();
  const textId = useId();
  const text = t(`steps.${step.id}`);
  const [voiceOn, setVoiceOn] = useMaiVoiceEnabled();
  const speaking = useMaiSpeaking();
  const isTutorialSpeaking = speaking.speaking && speaking.sourceId === 'tutorial';
  const { typed, done, complete } = useTypewriter(text, voiceOn);
  const [talkTick, setTalkTick] = useState(1);
  const [rect, setRect] = useState<Rect | null>(null);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const last = number === total;

  useEffect(() => {
    speakAsMai(text, { emotion: step.emotion, langHint: i18n.language, sourceId: 'tutorial' });
    return () => stopMaiVoice();
  }, [text, step.emotion, i18n.language]);

  useEffect(() => {
    if (!isTutorialSpeaking) return;
    const id = window.setInterval(() => setTalkTick((n) => (n === 3 ? 1 : n + 1)), 150);
    return () => {
      window.clearInterval(id);
      setTalkTick(1);
    };
  }, [isTutorialSpeaking]);

  // Follow the target as the layout moves (scrolling, resizing, panels opening).
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConfirmSkip(false);
    if (!step.target) {
      setRect(null);
      return;
    }
    const selector = step.target;
    const startedAt = Date.now();
    let skipped = false;
    let missingSince = Date.now();
    const measure = () => {
      const el = findTarget(selector);
      if (!el) {
        setRect(null);
        // Optional steps whose control isn't there (e.g. no event running) are left out.
        if (step.optional && !skipped && Date.now() - missingSince > 700) {
          skipped = true;
          onNext();
        }
        return;
      }
      missingSince = Date.now();
      let r = el.getBoundingClientRect();
      // Panels often grow as their content loads: keep the target in view while the step settles,
      // then leave scrolling to the player.
      if ((r.top < 0 || r.bottom > window.innerHeight) && Date.now() - startedAt < 2500) {
        el.scrollIntoView({ block: 'center', inline: 'nearest' });
        r = el.getBoundingClientRect();
      }
      // Scrolled out of sight: show the bubble on its own rather than pointing off screen.
      if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) {
        setRect(null);
        return;
      }
      const next = { top: r.top, left: r.left, width: r.width, height: r.height };
      setRect((prev) => (sameRect(prev, next) ? prev : next));
    };
    measure();
    const id = window.setInterval(measure, 200);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step, onNext]);

  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [step.id]);

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(BUBBLE_MAX, vw - 24);
  const hole = rect && {
    top: Math.max(0, rect.top - PAD),
    left: Math.max(0, rect.left - PAD),
    right: Math.min(vw, rect.left + rect.width + PAD),
    bottom: Math.min(vh, rect.top + rect.height + PAD),
  };

  // Bubble beside the target where there's room: below, above, then left/right, else the bottom.
  let bubble: CSSProperties;
  if (hole) {
    const centred = Math.min(Math.max(12, (hole.left + hole.right) / 2 - width / 2), vw - width - 12);
    if (vh - hole.bottom >= BUBBLE_ROOM) bubble = { top: hole.bottom + GAP, left: centred };
    else if (hole.top >= BUBBLE_ROOM) bubble = { bottom: vh - hole.top + GAP, left: centred };
    else if (hole.left >= width + 2 * GAP) bubble = { top: Math.max(12, Math.min(hole.top, vh - BUBBLE_ROOM)), left: hole.left - width - GAP };
    else if (vw - hole.right >= width + 2 * GAP) bubble = { top: Math.max(12, Math.min(hole.top, vh - BUBBLE_ROOM)), left: hole.right + GAP };
    else bubble = { bottom: 12, left: (vw - width) / 2 };
  } else if (step.kind === 'info' && step.dim !== false) {
    bubble = { top: '50%', left: (vw - width) / 2, transform: 'translateY(-50%)' };
  } else {
    // Doing something on the map (or reading a card): keep out of the way at the bottom.
    bubble = { bottom: 12, left: (vw - width) / 2 };
  }

  const blocking = step.kind === 'info' && step.dim !== false;
  const dimmed = !!hole || blocking;
  const shade: CSSProperties = { position: 'fixed', background: DIM, pointerEvents: 'auto' };

  const primary = () => {
    if (!done) {
      complete();
      return;
    }
    playSfx('pop', 0.35);
    if (last) onFinish();
    else onNext();
  };

  return createPortal(
    <div className="fixed inset-0 z-[80]" style={{ pointerEvents: 'none' }}>
      {dimmed && (hole ? (
        <>
          {/* Four shades around the hole; info steps also cover the hole itself. */}
          <div aria-hidden="true" style={{ ...shade, top: 0, left: 0, right: 0, height: hole.top }} />
          <div aria-hidden="true" style={{ ...shade, top: hole.bottom, left: 0, right: 0, bottom: 0 }} />
          <div aria-hidden="true" style={{ ...shade, top: hole.top, left: 0, width: hole.left, height: hole.bottom - hole.top }} />
          <div aria-hidden="true" style={{ ...shade, top: hole.top, left: hole.right, right: 0, height: hole.bottom - hole.top }} />
          {blocking && (
            <div aria-hidden="true" style={{ position: 'fixed', top: hole.top, left: hole.left, width: hole.right - hole.left, height: hole.bottom - hole.top, pointerEvents: 'auto' }} />
          )}
          <div
            aria-hidden="true"
            className="fixed rounded-2xl border-[3px] border-[#fde047] shadow-[0_0_0_3px_rgba(43,47,69,0.6),0_0_24px_rgba(253,224,71,0.8)] motion-safe:animate-pulse"
            style={{ top: hole.top, left: hole.left, width: hole.right - hole.left, height: hole.bottom - hole.top }}
          />
        </>
      ) : (
        <div aria-hidden="true" style={{ ...shade, inset: 0 }} />
      ))}

      <section
        role="dialog"
        aria-modal={blocking}
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="fixed flex flex-col gap-2 motion-safe:animate-pop-in"
        style={{ ...bubble, width, pointerEvents: 'auto' }}
      >
        <h2 id={titleId} className="sr-only">{t('title', { n: number, total })}</h2>
        <div className="flex items-end gap-1">
          <img
            src={sprite(!done ? 1 + ((typed.length >> 2) % 3) : isTutorialSpeaking ? talkTick : EMOTION_FRAME[step.emotion])}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="-mb-1 h-24 w-24 shrink-0 select-none object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] sm:h-28 sm:w-28"
          />
          <div className="relative min-w-0 flex-1 pt-4">
            <span className="dlg-pill absolute -top-1 left-4 z-10 flex min-h-[30px] items-center px-4 text-sm font-black tracking-wide text-white">
              {t('speaker')}
            </span>
            <div className="absolute -top-1 right-3 z-10 flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (isTutorialSpeaking) stopMaiVoice();
                  else speakAsMai(text, { emotion: step.emotion, langHint: i18n.language, sourceId: 'tutorial', force: true });
                }}
                aria-pressed={isTutorialSpeaking}
                aria-label={isTutorialSpeaking ? tNpc('stopVoice') : tNpc('replayVoice')}
                title={isTutorialSpeaking ? tNpc('stopVoice') : tNpc('replayVoice')}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2b2f45] bg-[#fffbeb] text-[#2b2f45] shadow transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <AudioLines className={`h-4 w-4 ${isTutorialSpeaking ? 'animate-pulse text-amber-600' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiSound('switch');
                  setVoiceOn(!voiceOn);
                }}
                aria-pressed={voiceOn}
                aria-label={voiceOn ? tNpc('voiceMute') : tNpc('voiceUnmute')}
                title={voiceOn ? tNpc('voiceMute') : tNpc('voiceUnmute')}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2b2f45] bg-[#fffbeb] text-[#2b2f45] shadow transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {voiceOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4 opacity-60" aria-hidden="true" />}
              </button>
            </div>
            <button
              type="button"
              onClick={complete}
              aria-hidden="true"
              tabIndex={-1}
              className="dlg-box block w-full cursor-default text-left text-sm font-semibold leading-snug text-[#2b2f45] sm:text-[15px]"
            >
              {typed}
              {!done && <span className="ml-0.5 inline-block w-1.5 animate-pulse">▍</span>}
            </button>
            <p id={textId} className="sr-only" aria-live="polite">{done ? text : ''}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.3)] ring-2 ring-[#2b2f45]/70">
          {confirmSkip ? (
            <>
              <p className="min-w-0 flex-1 text-xs font-bold leading-snug text-[#2b2f45]">{t('skipConfirm')}</p>
              <button
                type="button"
                onClick={() => setConfirmSkip(false)}
                className="dlg-pill dlg-pill-yellow min-h-[40px] shrink-0 px-3 text-xs font-black text-[#5a3200]"
              >
                {t('keepGoing')}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('popupClose', 0.35);
                  onSkip();
                }}
                className="min-h-[40px] shrink-0 rounded-full px-3 text-xs font-black text-[#ba464c] underline-offset-2 hover:underline"
              >
                {t('skipYes')}
              </button>
            </>
          ) : (
            <>
              <span className="text-xs font-black tabular-nums text-[#4a4f68]" aria-hidden="true">
                {t('stepOf', { n: number, total })}
              </span>
              <button
                type="button"
                onClick={() => setConfirmSkip(true)}
                className="min-h-[40px] rounded-full px-2 text-xs font-bold text-[#4a4f68] underline-offset-2 hover:text-[#2b2f45] hover:underline"
              >
                {t('skip')}
              </button>
              <span className="flex-1" />
              {step.kind === 'action' && done && (
                <span className="hidden text-[11px] font-semibold text-[#4a4f68] sm:inline">{t('orNext')}</span>
              )}
              <button
                ref={primaryRef}
                type="button"
                onClick={primary}
                className="dlg-pill dlg-pill-yellow min-h-[40px] shrink-0 px-4 text-sm font-black text-[#5a3200]"
              >
                {!done ? t('more') : last ? t('finish') : t('next')}
              </button>
            </>
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}
