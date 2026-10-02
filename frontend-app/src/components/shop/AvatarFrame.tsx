import type { CSSProperties, ReactNode } from 'react';

import type { FrameCode } from '../../services/shopApi';
import { useGamePrefs } from '../../utils/gamePrefs';

/** Ring colours per avatar frame; `flow` frames animate (when Title effects are on). */
const FRAME_STYLES: Record<FrameCode, { background: string; glow: string; flow?: boolean }> = {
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
};

/**
 * Draws a bought avatar frame (a coloured ring with a glow) around an avatar. With no frame,
 * renders the avatar unchanged.
 */
export default function AvatarFrame({
    frame,
    thickness = 4,
    radius = 10,
    children,
    className = '',
}: {
    frame: FrameCode | null | undefined;
    thickness?: number;
    radius?: number;
    children: ReactNode;
    className?: string;
}) {
    const { titleEffects } = useGamePrefs();
    if (!frame) return <span className={`relative inline-block ${className}`}>{children}</span>;
    const f = FRAME_STYLES[frame];
    const ring: CSSProperties = {
        inset: -thickness,
        borderRadius: radius,
        backgroundImage: f.background,
        backgroundSize: f.flow ? '300% 100%' : undefined,
        boxShadow: `0 0 0 1.5px #2b2f45, 0 0 12px ${f.glow}`,
    };
    return (
        <span className={`relative inline-block ${className}`}>
            <span aria-hidden="true" className={`absolute ${f.flow && titleEffects ? 'animate-title-flow' : ''}`} style={ring} />
            <span className="relative block">{children}</span>
        </span>
    );
}
