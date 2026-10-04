import type { CSSProperties, ReactNode } from 'react';

import type { FrameCode, HatCode } from '../../services/shopApi';
import AvatarHat from './AvatarHat';
import { useGamePrefs } from '../../utils/gamePrefs';

type RingFrame = { background: string; glow: string; flow?: boolean };

/** Ring colours per avatar frame; `flow` frames animate (when Title effects are on). */
const RING_FRAMES: Partial<Record<FrameCode, RingFrame>> = {
    FRAME_GOLD: { background: 'linear-gradient(135deg,#fff7c2,#f5b301 40%,#a16207 70%,#fde68a)', glow: 'rgba(245,179,1,0.75)' },
    FRAME_LEAF: { background: 'linear-gradient(135deg,#d9f99d,#22c55e 45%,#166534 75%,#86efac)', glow: 'rgba(34,197,94,0.7)' },
    FRAME_OCEAN: { background: 'linear-gradient(135deg,#cffafe,#22d3ee 40%,#1d4ed8 75%,#a5f3fc)', glow: 'rgba(34,211,238,0.75)' },
    FRAME_CRYSTAL: { background: 'linear-gradient(135deg,#f5f3ff,#c4b5fd 30%,#f0abfc 55%,#67e8f9 80%,#ffffff)', glow: 'rgba(196,181,253,0.9)' },
    FRAME_FLAME: { background: 'linear-gradient(90deg,#fde047,#f97316,#dc2626,#f97316,#fde047)', glow: 'rgba(249,115,22,0.85)', flow: true },
    FRAME_LAVA: { background: 'linear-gradient(90deg,#1c1917,#dc2626,#f97316,#1c1917,#b91c1c,#fbbf24,#1c1917)', glow: 'rgba(220,38,38,0.85)', flow: true },
    FRAME_GALAXY: { background: 'linear-gradient(90deg,#1e1b4b,#7c3aed,#ec4899,#1e1b4b,#22d3ee,#a855f7,#1e1b4b)', glow: 'rgba(124,58,237,0.85)', flow: true },
    FRAME_RAINBOW: {
        background: 'linear-gradient(90deg,#f43f5e,#f59e0b,#facc15,#22c55e,#06b6d4,#6366f1,#a855f7,#f43f5e)',
        glow: 'rgba(168,85,247,0.7)',
        flow: true,
    },
    /** Grand Opening event prize (not sold): red ribbon and gold, like an opening-day ribbon. */
    FRAME_GRAND_OPENING: {
        background: 'linear-gradient(90deg,#b91c1c,#fbbf24,#fff7c2,#fbbf24,#dc2626,#fbbf24,#fff7c2,#b91c1c)',
        glow: 'rgba(251,191,36,0.9)',
        flow: true,
    },
};

/**
 * Illustrated frames cut from the Vecteezy "game avatar frames with fantasy borders" sheet
 * (/public/avatar-frames, made by scripts/avatar-frames/cut-frames.py). Each image is a square
 * centred on the ring's hole; `hole` is the hole's diameter as a fraction of the image width.
 */
const ART_FRAMES: Partial<Record<FrameCode, { src: string; hole: number }>> = {
    FRAME_BUTTERFLY: { src: '/avatar-frames/butterfly.webp', hole: 0.3846 },
    FRAME_FLOWER: { src: '/avatar-frames/flower.webp', hole: 0.5283 },
    FRAME_FOX: { src: '/avatar-frames/fox.webp', hole: 0.52 },
    FRAME_BUNNY: { src: '/avatar-frames/bunny.webp', hole: 0.4409 },
    FRAME_SKY: { src: '/avatar-frames/sky.webp', hole: 0.5417 },
    FRAME_UNICORN: { src: '/avatar-frames/unicorn.webp', hole: 0.4212 },
    FRAME_PRINCESS: { src: '/avatar-frames/princess.webp', hole: 0.429 },
    FRAME_WIZARD: { src: '/avatar-frames/wizard.webp', hole: 0.4162 },
    FRAME_MOON: { src: '/avatar-frames/moon.webp', hole: 0.5695 },
    FRAME_HORNS: { src: '/avatar-frames/horns.webp', hole: 0.4878 },
};

/** The avatar reaches slightly under the ring so no gap shows at the hole's edge. */
const HOLE_OVERLAP = 1.04;

/**
 * A worn hat over the avatar's visible circle/square of diameter `d`, centred in a `size` box. The
 * brim sits a little below the top so it rests on the head (DiceBear heads fill the upper part).
 */
function Hat({ hat, size, d }: { hat: HatCode; size: number; d: number }) {
    const width = d * 0.9;
    const top = (size - d) / 2 + d * 0.3 - width * 0.64;
    return (
        <span className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2" style={{ top }}>
            <AvatarHat hat={hat} width={width} />
        </span>
    );
}

/**
 * Draws a bought avatar frame around an avatar: a coloured ring with a glow, or an illustrated
 * frame. Illustrated frames show the avatar as a circle in the ring's hole and spill outside the
 * `size` box (about 25% each side) without changing the layout, so leave room around it.
 * With no frame, renders the avatar unchanged. A worn `hat` is drawn on top in every case.
 */
export default function AvatarFrame({
    frame,
    size,
    inset = 0,
    thickness = 4,
    radius = 10,
    hat,
    children,
    className = '',
}: {
    frame: FrameCode | null | undefined;
    /** Width/height of the avatar element (px); illustrated frames are scaled from it. */
    size: number;
    /** Border the avatar element draws itself (px), cropped away inside illustrated frames. */
    inset?: number;
    thickness?: number;
    radius?: number;
    /** Hat worn on top of the avatar. */
    hat?: HatCode | null;
    children: ReactNode;
    className?: string;
}) {
    const { titleEffects } = useGamePrefs();
    const art = frame ? ART_FRAMES[frame] : undefined;
    const ring = frame ? RING_FRAMES[frame] : undefined;

    if (art) {
        // Frame image size: 1.5x the avatar box, but never so big that the avatar shrinks below 62%.
        const image = Math.max(size * 1.5, (0.62 * size) / (art.hole * HOLE_OVERLAP));
        const avatar = image * art.hole * HOLE_OVERLAP;
        return (
            <span className={`relative inline-block ${className}`} style={{ width: size, height: size }}>
                <span className="absolute left-1/2 top-1/2 overflow-hidden rounded-full" style={{ width: avatar, height: avatar, transform: 'translate(-50%,-50%)' }}>
                    <span
                        className="absolute left-1/2 top-1/2 block"
                        style={{ width: size, height: size, transform: `translate(-50%,-50%) scale(${avatar / (size - 2 * inset)})` }}
                    >
                        {children}
                    </span>
                </span>
                <img
                    src={art.src}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
                    style={{ width: image, height: image, transform: 'translate(-50%,-50%)' }}
                />
                {hat && <Hat hat={hat} size={size} d={avatar} />}
            </span>
        );
    }

    const hatEl = hat ? <Hat hat={hat} size={size} d={size - 2 * inset} /> : null;
    if (!ring) {
        return (
            <span className={`relative inline-block ${className}`}>
                {children}
                {hatEl}
            </span>
        );
    }
    const ringStyle: CSSProperties = {
        inset: -thickness,
        borderRadius: radius,
        backgroundImage: ring.background,
        backgroundSize: ring.flow ? '300% 100%' : undefined,
        boxShadow: `0 0 0 1.5px #2b2f45, 0 0 12px ${ring.glow}`,
    };
    return (
        <span className={`relative inline-block ${className}`}>
            <span aria-hidden="true" className={`absolute ${ring.flow && titleEffects ? 'animate-title-flow' : ''}`} style={ringStyle} />
            <span className="relative block">{children}</span>
            {hatEl}
        </span>
    );
}
