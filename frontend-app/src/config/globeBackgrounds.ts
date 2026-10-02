import type { CSSProperties } from 'react';

import type { BackgroundCode } from '../services/shopApi';

/** Tiny star field (two layers of dots) reused by the night skies. */
const STARS =
    'radial-gradient(1.5px 1.5px at 12% 22%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 68% 14%, #fff 50%, transparent 51%), ' +
    'radial-gradient(1.5px 1.5px at 82% 64%, #fde68a 50%, transparent 51%), radial-gradient(1px 1px at 32% 78%, #fff 50%, transparent 51%), ' +
    'radial-gradient(1px 1px at 48% 40%, #c7d2fe 50%, transparent 51%), radial-gradient(1.5px 1.5px at 90% 30%, #fff 50%, transparent 51%)';

/** Sky drawn behind the globe for each background bought in the shop (overrides the map style's own sky). */
export const GLOBE_BACKGROUNDS: Record<BackgroundCode, CSSProperties> = {
    BG_CANDY: {
        background: 'radial-gradient(circle at 30% 20%, #fff1f9 0%, transparent 40%), linear-gradient(160deg, #fbcfe8 0%, #c4b5fd 50%, #a5f3fc 100%)',
    },
    BG_AURORA: {
        background:
            `${STARS}, radial-gradient(ellipse 60% 30% at 25% 12%, rgba(52,211,153,0.55), transparent 70%), ` +
            'radial-gradient(ellipse 50% 28% at 75% 8%, rgba(167,139,250,0.5), transparent 70%), ' +
            'radial-gradient(ellipse 70% 25% at 50% 22%, rgba(34,211,238,0.35), transparent 70%), linear-gradient(180deg, #020617 0%, #0b1d3a 60%, #0f2a4a 100%)',
        backgroundSize: '220px 220px, 100% 100%, 100% 100%, 100% 100%, 100% 100%',
    },
    BG_SUNSET: {
        background: 'radial-gradient(circle at 50% 100%, rgba(253,224,71,0.85), transparent 45%), linear-gradient(180deg, #1e1b4b 0%, #6d28d9 30%, #db2777 58%, #f97316 82%, #fde047 100%)',
    },
    BG_GALAXY: {
        background:
            `${STARS}, radial-gradient(ellipse 45% 35% at 30% 35%, rgba(236,72,153,0.45), transparent 70%), ` +
            'radial-gradient(ellipse 40% 30% at 72% 62%, rgba(99,102,241,0.5), transparent 70%), radial-gradient(circle at 50% 50%, #1e1b4b 0%, #0b0720 70%)',
        backgroundSize: '180px 180px, 100% 100%, 100% 100%, 100% 100%',
    },
};
