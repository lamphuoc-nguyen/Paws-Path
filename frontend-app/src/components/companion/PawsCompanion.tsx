import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { PetCode } from '../../services/shopApi';
import type { Companion } from '../../services/stickerApi';
import { playSfx } from '../../utils/uiSound';

const OUTLINE = '#3b2a1a';
const FUR = '#e0a96d';
const CREAM = '#fbe7c6';
const EAR = '#8b5a2b';

/** One new trick per stage (index = stage); see StickerService.COMPANION_STAGES. */
const TRICKS = ['hop', 'spin', 'roll', 'dance', 'flip'] as const;
type Trick = (typeof TRICKS)[number];

/** Size grows with the stage: a little pup at first. */
const STAGE_SCALE = [0.72, 0.8, 0.88, 0.94, 1];

/**
 * Paws the puppy (viewBox 0 0 120 120, sitting). `accessory` is the PET_ item worn; from stage 2
 * the collar gets a star tag, and at the last stage a gold medal.
 */
export function PawsArt({ stage, accessory, size }: { stage: number; accessory?: PetCode | null; size: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="overflow-visible">
      {accessory === 'PET_CAPE' && (
        <path d="M40 70 Q30 100 34 114 L86 114 Q90 100 80 70 Z" fill="#7c3aed" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
      )}
      {/* Tail (wags) */}
      <path className="paws-tail" d="M82 96 Q100 92 98 72" stroke={FUR} strokeWidth="9" strokeLinecap="round" fill="none" />
      {/* Body */}
      <ellipse cx="60" cy="88" rx="26" ry="22" fill={FUR} stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="60" cy="94" rx="15" ry="14" fill={CREAM} />
      <ellipse cx="49" cy="107" rx="8.5" ry="5.5" fill={CREAM} stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="71" cy="107" rx="8.5" ry="5.5" fill={CREAM} stroke={OUTLINE} strokeWidth="2" />
      {/* Collar */}
      <path d="M41 70 Q60 80 79 70" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" fill="none" />
      {accessory === 'PET_BANDANA' && (
        <>
          <path d="M39 69 Q60 78 81 69 L60 93 Z" fill="#ef4444" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="54" cy="78" r="1.8" fill="#fff" />
          <circle cx="64" cy="80" r="1.8" fill="#fff" />
          <circle cx="60" cy="87" r="1.6" fill="#fff" />
        </>
      )}
      {accessory === 'PET_SCARF' && (
        <>
          <path d="M80 72 L88 98 L78 99 L72 76 Z" fill="#3b82f6" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M39 67 Q60 80 81 67 L82 75 Q60 88 38 75 Z" fill="#60a5fa" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M48 73 L50 80 M60 76 L60 83 M72 73 L70 80" stroke="#fff" strokeWidth="2.5" />
        </>
      )}
      {accessory === 'PET_CAPE' && <circle cx="60" cy="76" r="4" fill="#fbbf24" stroke={OUTLINE} strokeWidth="1.5" />}
      {!accessory?.match(/BANDANA|SCARF|CAPE/) && stage >= 2 && (
        stage >= 4 ? (
          <g>
            <circle cx="60" cy="81" r="6.5" fill="#fbbf24" stroke={OUTLINE} strokeWidth="2" />
            <path d="M60 77 l1.4 2.9 3.2 .4 -2.3 2.2 .6 3.1 -2.9 -1.5 -2.9 1.5 .6 -3.1 -2.3 -2.2 3.2 -.4 Z" fill="#fff7d6" />
          </g>
        ) : (
          <path d="M60 75 l2 4 4.4 .6 -3.2 3.1 .8 4.3 -4 -2.1 -4 2.1 .8 -4.3 -3.2 -3.1 4.4 -.6 Z" fill="#fde047" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
        )
      )}
      {/* Head */}
      <ellipse cx="37" cy="52" rx="8" ry="16" transform="rotate(18 37 52)" fill={EAR} stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="83" cy="52" rx="8" ry="16" transform="rotate(-18 83 52)" fill={EAR} stroke={OUTLINE} strokeWidth="2" />
      <circle cx="60" cy="50" r="24" fill={FUR} stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="60" cy="61" rx="13" ry="10" fill={CREAM} />
      <circle cx="44" cy="60" r="4" fill="#f9a8d4" opacity="0.7" />
      <circle cx="76" cy="60" r="4" fill="#f9a8d4" opacity="0.7" />
      <circle cx="51" cy="48" r="3.6" fill={OUTLINE} />
      <circle cx="69" cy="48" r="3.6" fill={OUTLINE} />
      <circle cx="52.2" cy="46.8" r="1.2" fill="#fff" />
      <circle cx="70.2" cy="46.8" r="1.2" fill="#fff" />
      <ellipse cx="60" cy="56" rx="4.2" ry="3" fill={OUTLINE} />
      <path d="M60 59 Q60 64 55 64 M60 59 Q60 64 65 64" stroke={OUTLINE} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M57.5 64 Q60 70 62.5 64 Z" fill="#fb7185" />
      {accessory === 'PET_GLASSES' && (
        <g fill="rgba(186,230,253,0.35)" stroke={OUTLINE} strokeWidth="2">
          <circle cx="51" cy="48" r="7" />
          <circle cx="69" cy="48" r="7" />
          <path d="M58 48 L62 48" fill="none" />
        </g>
      )}
      {accessory === 'PET_BOW' && (
        <g transform="translate(76 30) rotate(15)">
          <path d="M0 0 L-11 -7 L-11 7 Z M0 0 L11 -7 L11 7 Z" fill="#f472b6" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <circle r="3.5" fill="#ec4899" stroke={OUTLINE} strokeWidth="1.5" />
        </g>
      )}
      {accessory === 'PET_EXPLORER' && (
        <g>
          <ellipse cx="60" cy="31" rx="26" ry="5" fill="#c9a464" stroke={OUTLINE} strokeWidth="2" />
          <path d="M44 30 Q44 12 60 12 Q76 12 76 30 Z" fill="#e3c88d" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M44.5 25 Q60 29 75.5 25 L76 30 Q60 34 44 30 Z" fill="#7c4a1e" />
        </g>
      )}
    </svg>
  );
}

type Props = {
  companion: Companion;
  accessory?: PetCode | null;
  /** Base size (px) of a fully grown Paws. */
  size?: number;
};

/**
 * Paws, the companion puppy, in the lobby. Tapping it does a trick (one more for each stage) and
 * says how many more stickers until the next one.
 */
export default function PawsCompanion({ companion, accessory, size = 96 }: Props) {
  const { t } = useTranslation('stickers');
  const stage = Math.max(0, Math.min(TRICKS.length - 1, companion.stage));
  const [trick, setTrick] = useState<Trick | null>(null);
  const [bubble, setBubble] = useState(false);
  const turn = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const play = () => {
    // Cycle through the tricks learned so far, newest first.
    const learned = TRICKS.slice(0, stage + 1);
    const next = learned[learned.length - 1 - (turn.current++ % learned.length)];
    setTrick(null);
    requestAnimationFrame(() => setTrick(next));
    setBubble(true);
    playSfx('pop', 0.4);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBubble(false), 4000);
  };

  const left = companion.nextAt === null ? 0 : companion.nextAt - companion.stickers;
  const message =
    companion.nextAt === null
      ? t('companion.allTricks')
      : t('companion.nextTrick', { count: left, trick: t(`companion.tricks.${TRICKS[stage + 1]}`) });

  return (
    <div className="relative flex flex-col items-center">
      {bubble && (
        <div
          role="status"
          className="absolute bottom-full left-1/2 mb-1 w-56 -translate-x-1/2 rounded-2xl bg-white px-3 py-2 text-center text-xs font-bold leading-snug text-[#2b2f45] shadow-lg ring-2 ring-[#2b2f45] motion-safe:animate-pop-in"
        >
          {trick && <p className="text-sm font-black text-[#7c4a03]">{t('companion.didTrick', { trick: t(`companion.tricks.${trick}`) })}</p>}
          <p>{message}</p>
          <span aria-hidden="true" className="absolute left-1/2 top-full -mt-1 h-3 w-3 -translate-x-1/2 rotate-45 bg-white ring-2 ring-[#2b2f45] [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
        </div>
      )}
      <button
        type="button"
        onClick={play}
        aria-label={t('companion.aria', { stage: t(`companion.stages.${stage}`) })}
        className="paws-companion rounded-full transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
      >
        <span key={trick ?? 'idle'} className={`block ${trick ? `paws-trick-${trick}` : ''}`} onAnimationEnd={() => setTrick(null)}>
          <PawsArt stage={stage} accessory={accessory} size={size * STAGE_SCALE[stage]} />
        </span>
      </button>
      <span className="mt-0.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-black text-[#7c4a03] ring-1 ring-[#f5b301]">
        {t(`companion.stages.${stage}`)}
      </span>
    </div>
  );
}
