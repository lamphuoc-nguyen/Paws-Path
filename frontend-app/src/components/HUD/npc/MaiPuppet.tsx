/**
 * True Multi-Layer Articulated Chibi Puppet for Mai (NPCDialogueBox).
 *
 * Combines:
 *   - Pre-extracted 512×512 original PNG heads (preserving Mai's exact nón lá, braids,
 *     sakura clip, Korean jokduri, Parisian beret, and all 7 native Áo Dài expressions)
 *   - Seamless separated articulated body layers (`MaiBodyRig`: torso, left/right arms
 *     with rounded shoulder sockets & pose-aware hands, left/right legs with cultural shoes)
 *   - Exact centered SVG Face Emotes & 3-frame lip-sync for all 9 cultural outfits
 *   - Situation-aware arm, hand, leg, head & body choreography across all 10 poses
 */
import { useEffect, useState } from 'react';
import type { MaiOutfitId } from './maiWardrobe';
import { MAI_AODAI_HEAD, MAI_CULTURAL_HEAD, MAI_CULTURAL_HEAD_BLANK } from './maiWardrobe';
import { OutfitArm, OutfitHeadwear, OutfitLeg, OutfitTorso } from './MaiBodyRig';

export type MaiPose =
  | 'idle'
  | 'wave'
  | 'talking'
  | 'listening'
  | 'thinking'
  | 'quizmaster'
  | 'celebrate'
  | 'proud'
  | 'encourage'
  | 'surprised';

export type MaiFaceEmote =
  | 'neutral'
  | 'happy'
  | 'starry'
  | 'wink'
  | 'celebrate'
  | 'thinking'
  | 'surprised'
  | 'encourage'
  | 'curious'
  | 'proud';

interface FaceMetrics {
  leye: [number, number];
  reye: [number, number];
  mouth: [number, number];
  skin: string;
}

/** Exact centered 512×512 face coordinates matching `public/images/AI/heads/*-blank.png`. */
const CENTERED_BASE_FACE: FaceMetrics = {
  leye: [222, 184],
  reye: [289, 183],
  mouth: [256, 206],
  skin: '#ffe4c9',
};

const CUSTOM_OUTFIT_FACE: Record<Exclude<MaiOutfitId, 'aodai'>, FaceMetrics> = {
  kimono: CENTERED_BASE_FACE,
  hanfu: CENTERED_BASE_FACE,
  chutthai: CENTERED_BASE_FACE,
  kebaya: CENTERED_BASE_FACE,
  sari: CENTERED_BASE_FACE,
  silkroad: CENTERED_BASE_FACE,
  nordic: CENTERED_BASE_FACE,
  hanbok: CENTERED_BASE_FACE,
  paris: CENTERED_BASE_FACE,
};

/** Picks the best native CHIBI_1..7 extracted head for Vietnam Áo Dài (zero overlay overlap!). */
function resolveAoDaiHead(emote: MaiFaceEmote, blinking: boolean, talking: boolean, talkFrame: number): string {
  if (talking) return MAI_AODAI_HEAD(talkFrame); // CHIBI_1 / 2 / 3 mouth flap
  if (emote === 'celebrate' || emote === 'happy' || emote === 'proud') return MAI_AODAI_HEAD(5); // ^ ^ joyful eyes
  if (emote === 'wink') return MAI_AODAI_HEAD(6); // playful wink
  if (emote === 'surprised') return MAI_AODAI_HEAD(1); // surprised O mouth
  if (emote === 'encourage' || emote === 'starry') return MAI_AODAI_HEAD(4); // starry open smile
  if (blinking) return MAI_AODAI_HEAD(5); // natural eye blink
  if (emote === 'thinking') return MAI_AODAI_HEAD(3); // gentle pensive smile
  return MAI_AODAI_HEAD(7); // starry cute idle
}

/** Draws crisp eyes & mouth onto a clean blank-face head PNG (zero overlapping eyes!). */
function CulturalFaceOverlay({
  face,
  emote,
  blinking,
  talking,
  talkFrame,
}: {
  face: FaceMetrics;
  emote: MaiFaceEmote;
  blinking: boolean;
  talking: boolean;
  talkFrame: number;
}) {
  const [lx, ly] = face.leye;
  const [rx, ry] = face.reye;
  const [mx, my] = face.mouth;
  const ink = '#331d0e';

  const renderEyes = () => {
    if (blinking && emote !== 'celebrate' && emote !== 'surprised') {
      return (
        <g fill="none" stroke={ink} strokeWidth="4.4" strokeLinecap="round">
          <path d={`M${lx - 14} ${ly + 1} Q${lx} ${ly + 8} ${lx + 14} ${ly + 1}`} />
          <path d={`M${rx - 14} ${ry + 1} Q${rx} ${ry + 8} ${rx + 14} ${ry + 1}`} />
        </g>
      );
    }

    if (emote === 'celebrate' || emote === 'happy' || emote === 'proud') {
      return (
        <g>
          <g fill="none" stroke={ink} strokeWidth="4.8" strokeLinecap="round">
            <path d={`M${lx - 14} ${ly + 4} Q${lx} ${ly - 10} ${lx + 14} ${ly + 4}`} />
            <path d={`M${rx - 14} ${ry + 4} Q${rx} ${ry - 10} ${rx + 14} ${ry + 4}`} />
          </g>
          <ellipse cx={lx - 9} cy={ly + 19} rx="12" ry="6" fill="#fb7185" opacity=".36" />
          <ellipse cx={rx + 9} cy={ry + 19} rx="12" ry="6" fill="#fb7185" opacity=".36" />
        </g>
      );
    }

    if (emote === 'wink') {
      return (
        <g>
          <path d={`M${lx - 14} ${ly + 3} Q${lx} ${ly - 9} ${lx + 14} ${ly + 3}`} fill="none" stroke={ink} strokeWidth="4.8" strokeLinecap="round" />
          <circle cx={rx} cy={ry} r="13.5" fill={ink} />
          <polygon
            points={`${rx},${ry - 9} ${rx + 2.8},${ry - 2.8} ${rx + 9},${ry} ${rx + 2.8},${ry + 2.8} ${rx},${ry + 9} ${rx - 2.8},${ry + 2.8} ${rx - 9},${ry} ${rx - 2.8},${ry - 2.8}`}
            fill="#fffdf5"
          />
        </g>
      );
    }

    if (emote === 'thinking') {
      return (
        <g>
          <circle cx={lx} cy={ly} r="13.5" fill={ink} />
          <circle cx={lx + 4} cy={ly - 4} r="4.5" fill="#fffdf5" />
          <circle cx={lx - 3} cy={ly + 4} r="2" fill="#fffdf5" opacity=".75" />
          <circle cx={rx} cy={ry} r="13.5" fill={ink} />
          <circle cx={rx + 4} cy={ry - 4} r="4.5" fill="#fffdf5" />
          <circle cx={rx - 3} cy={ry + 4} r="2" fill="#fffdf5" opacity=".75" />
        </g>
      );
    }

    if (emote === 'surprised') {
      return (
        <g>
          <circle cx={lx} cy={ly} r="14.5" fill={ink} />
          <circle cx={lx - 4} cy={ly - 4} r="5" fill="#ffffff" />
          <circle cx={lx + 4} cy={ly + 5} r="2.4" fill="#ffffff" />
          <circle cx={rx} cy={ry} r="14.5" fill={ink} />
          <circle cx={rx - 4} cy={ry - 4} r="5" fill="#ffffff" />
          <circle cx={rx + 4} cy={ry + 5} r="2.4" fill="#ffffff" />
        </g>
      );
    }

    if (emote === 'curious') {
      return (
        <g>
          <circle cx={lx} cy={ly} r="13.5" fill={ink} />
          <circle cx={lx - 4} cy={ly - 2} r="4.6" fill="#fffdf5" />
          <circle cx={lx + 3} cy={ly + 4} r="2" fill="#fffdf5" opacity=".8" />
          <circle cx={rx} cy={ry} r="13.5" fill={ink} />
          <circle cx={rx - 4} cy={ry - 2} r="4.6" fill="#fffdf5" />
          <circle cx={rx + 3} cy={ry + 4} r="2" fill="#fffdf5" opacity=".8" />
        </g>
      );
    }

    if (emote === 'encourage') {
      // Warm caring sparkly eyes + gentle rosy blush (clean single silhouette, no under-eye line)
      return (
        <g>
          <circle cx={lx} cy={ly} r="13.5" fill={ink} />
          <circle cx={lx - 3.5} cy={ly - 3.5} r="4.8" fill="#fffdf5" />
          <circle cx={lx + 4} cy={ly + 4} r="2.2" fill="#fffdf5" opacity=".85" />
          <circle cx={rx} cy={ry} r="13.5" fill={ink} />
          <circle cx={rx - 3.5} cy={ry - 3.5} r="4.8" fill="#fffdf5" />
          <circle cx={rx + 4} cy={ry + 4} r="2.2" fill="#fffdf5" opacity=".85" />
          <ellipse cx={lx - 9} cy={ly + 19} rx="11" ry="5.5" fill="#fb7185" opacity=".32" />
          <ellipse cx={rx + 9} cy={ry + 19} rx="11" ry="5.5" fill="#fb7185" opacity=".32" />
        </g>
      );
    }

    // Default starry neutral eyes (when talking in neutral emote)
    return (
      <g>
        <circle cx={lx} cy={ly} r="13.5" fill={ink} />
        <polygon
          points={`${lx},${ly - 8.5} ${lx + 2.6},${ly - 2.6} ${lx + 8.5},${ly} ${lx + 2.6},${ly + 2.6} ${lx},${ly + 8.5} ${lx - 2.6},${ly + 2.6} ${lx - 8.5},${ly} ${lx - 2.6},${ly - 2.6}`}
          fill="#fffdf5"
        />
        <circle cx={rx} cy={ry} r="13.5" fill={ink} />
        <polygon
          points={`${rx},${ry - 8.5} ${rx + 2.6},${ry - 2.6} ${rx + 8.5},${ry} ${rx + 2.6},${ry + 2.6} ${rx},${ry + 8.5} ${rx - 2.6},${ry + 2.6} ${rx - 8.5},${ry} ${rx - 2.6},${ry - 2.6}`}
          fill="#fffdf5"
        />
      </g>
    );
  };

  const renderMouth = () => {
    if (talking) {
      if (talkFrame === 1) {
        return <ellipse cx={mx} cy={my + 2} rx="6.5" ry="8" fill="#d96b68" stroke={ink} strokeWidth="2.4" />;
      }
      if (talkFrame === 2) {
        return (
          <path
            d={`M${mx - 10} ${my - 1} Q${mx} ${my + 13} ${mx + 10} ${my - 1} Z`}
            fill="#e57373"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        );
      }
      return <path d={`M${mx - 7} ${my} Q${mx} ${my + 6} ${mx + 7} ${my}`} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />;
    }

    if (emote === 'celebrate' || emote === 'happy') {
      return (
        <g>
          <path
            d={`M${mx - 11} ${my - 2} Q${mx} ${my + 14} ${mx + 11} ${my - 2} Z`}
            fill="#e05660"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d={`M${mx - 7} ${my + 1} Q${mx} ${my + 4} ${mx + 7} ${my + 1}`} fill="none" stroke="#fffdf7" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }

    if (emote === 'surprised') {
      return <ellipse cx={mx} cy={my + 3} rx="6.8" ry="8.8" fill="#d96b68" stroke={ink} strokeWidth="2.5" />;
    }

    if (emote === 'thinking') {
      return (
        <path
          d={`M${mx - 8} ${my + 2} Q${mx - 4} ${my - 2} ${mx} ${my + 2} T${mx + 8} ${my + 2}`}
          fill="none"
          stroke={ink}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    }

    if (emote === 'neutral' || emote === 'starry' || emote === 'curious') {
      return (
        <path
          d={`M${mx - 6} ${my} Q${mx} ${my + 5} ${mx + 6} ${my}`}
          fill="none"
          stroke={ink}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    }

    return (
      <path
        d={`M${mx - 9} ${my - 1} Q${mx} ${my + 9} ${mx + 9} ${my - 1}`}
        fill="none"
        stroke={ink}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    );
  };

  return (
    <g aria-hidden="true">
      {renderEyes()}
      {renderMouth()}
    </g>
  );
}

/** Floating situational reaction bubble above Mai's shoulder (stars, lightbulb, ?, !, listening dots). */
export function PoseReactionCharm({ pose }: { pose: MaiPose }) {
  if (pose === 'thinking') {
    return (
      <span className="mai-react-bubble" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path d="M9.5 8.5 C9.5 6 14.5 6 14.5 8.8 C14.5 10.6 12 11.2 12 13.5" fill="none" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
          <circle cx="12" cy="17.8" r="1.9" fill="#d97706" />
        </svg>
      </span>
    );
  }
  if (pose === 'surprised') {
    return (
      <span className="mai-react-bubble" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path d="M12 5 V13.5" stroke="#dc2626" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="12" cy="18" r="2" fill="#dc2626" />
        </svg>
      </span>
    );
  }
  if (pose === 'celebrate' || pose === 'proud') {
    return (
      <span className="mai-react-bubble mai-react-gold" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <polygon points="12,2.5 14.8,8.8 21.5,9.5 16.4,14 17.9,20.6 12,17.2 6.1,20.6 7.6,14 2.5,9.5 9.2,8.8" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
        </svg>
      </span>
    );
  }
  if (pose === 'encourage') {
    return (
      <span className="mai-react-bubble" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path d="M12 4 C8.5 4 6.5 6.8 6.5 9.5 C6.5 11.8 8.2 13 8.8 14.8 H15.2 C15.8 13 17.5 11.8 17.5 9.5 C17.5 6.8 15.5 4 12 4 Z" fill="#fde047" stroke="#b45309" strokeWidth="1.5" />
          <path d="M9.5 18 H14.5 M10.5 20.5 H13.5" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (pose === 'listening') {
    return (
      <span className="mai-react-bubble" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <circle cx="7" cy="12" r="2.1" fill="#0284c7" className="mai-dot-1" />
          <circle cx="12" cy="12" r="2.1" fill="#0284c7" className="mai-dot-2" />
          <circle cx="17" cy="12" r="2.1" fill="#0284c7" className="mai-dot-3" />
        </svg>
      </span>
    );
  }
  return null;
}

interface MaiPuppetProps {
  outfitId: MaiOutfitId;
  pose: MaiPose;
  emote: MaiFaceEmote;
  talking: boolean;
  talkFrame: number;
  poofing?: boolean;
  ambient?: boolean;
  alt?: string;
}

export default function MaiPuppet({
  outfitId,
  pose,
  emote,
  talking,
  talkFrame,
  poofing = false,
  ambient = true,
  alt = '',
}: MaiPuppetProps) {
  const [blinking, setBlinking] = useState(false);

  // Natural periodic eye blink every ~3.8s when ambient motion is on.
  useEffect(() => {
    if (!ambient) return;
    let blinkTimeout: number | null = null;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 155);
    }, 3800);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
    };
  }, [ambient]);

  const useCustomFaceOverlay =
    outfitId !== 'aodai' && (blinking || talking || (emote !== 'neutral' && emote !== 'starry'));

  const headSrc =
    outfitId === 'aodai'
      ? resolveAoDaiHead(emote, blinking, talking, talkFrame)
      : useCustomFaceOverlay
        ? MAI_CULTURAL_HEAD_BLANK[outfitId]
        : MAI_CULTURAL_HEAD[outfitId];
  const face = useCustomFaceOverlay ? CUSTOM_OUTFIT_FACE[outfitId] : null;
  const rightArmInFrontOfHead = pose === 'thinking';

  return (
    <svg
      viewBox="0 0 512 512"
      overflow="visible"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`mai-puppet-svg mai-pose-${pose} ${poofing ? 'pc-wardrobe-poof' : ''}`}
    >
      <g className="mai-rig-body">
        {/* 1. Articulated Legs + Cultural Footwear (tucked cleanly behind skirt hem) */}
        <OutfitLeg outfitId={outfitId} side="left" />
        <OutfitLeg outfitId={outfitId} side="right" />

        {/* 2. Complete Unbroken Cultural Torso & Skirt */}
        <OutfitTorso outfitId={outfitId} />

        {/* 3. Articulated Arms + Pose-Aware Hands */}
        <OutfitArm outfitId={outfitId} side="left" pose={pose} />
        {!rightArmInFrontOfHead && <OutfitArm outfitId={outfitId} side="right" pose={pose} />}

        {/* 4. Original Extracted PNG Head + Hairpiece + Expressions */}
        <g className="mai-rig-head">
          <image href={headSrc} x="0" y="0" width="512" height="512" />
          <OutfitHeadwear outfitId={outfitId} />
          {face && (
            <CulturalFaceOverlay
              face={face}
              emote={emote}
              blinking={blinking}
              talking={talking}
              talkFrame={talkFrame}
            />
          )}
        </g>

        {/* When thinking, right hand rests cleanly in front of Mai's chin */}
        {rightArmInFrontOfHead && <OutfitArm outfitId={outfitId} side="right" pose={pose} />}
      </g>
    </svg>
  );
}
