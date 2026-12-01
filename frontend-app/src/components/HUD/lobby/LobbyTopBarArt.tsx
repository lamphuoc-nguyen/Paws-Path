import { useId } from "react";

function useSvgKey(): string {
    return "ltb" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Enchanted Vietnamese Pagoda-Eave & Silk Canopy Backdrop (zero bolts or industrial rivets!).
 * Features:
 *   - Graceful upturned pagoda-eave corners ("mái đình cong") edged in gold leaf
 *   - Real SVG `<feTurbulence>` woven twilight silk-brocade texture
 *   - Openwork lotus petals & Vietnamese "mây sóng" cloud-wave filigree + subtle constellation stars
 *   - Two tiny swaying silk lanterns suspended delicately beneath the upturned left & right eaves
 */
export function LanternCanopyRailFrame() {
    const id = useSvgKey();
    const canopyPath =
        "M 22 6 C 12 6, 6 2, 2 0 C 5 10, 7 18, 7 28 L 7 44 C 7 55, 16 61, 28 61 L 1252 61 C 1264 61, 1273 55, 1273 44 L 1273 28 C 1273 18, 1275 10, 1278 0 C 1274 2, 1268 6, 1258 6 Z";

    return (
        <svg
            className="ltb-frame-bg !overflow-visible"
            viewBox="0 0 1280 64"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <defs>
                <clipPath id={`${id}clip`}>
                    <path d={canopyPath} />
                </clipPath>
                {/* Fine woven indigo silk-brocade texture */}
                <filter id={`${id}silk`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".45 .18" numOctaves="2" seed="17" />
                    <feColorMatrix values="0 0 0 0 .35 0 0 0 0 .32 0 0 0 0 .68 0 0 0 .22 0" />
                </filter>
                <linearGradient id={`${id}canopy`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#26285a" />
                    <stop offset="55%" stopColor="#161a3c" />
                    <stop offset="100%" stopColor="#0d112b" />
                </linearGradient>
                <linearGradient id={`${id}goldLeaf`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="22%" stopColor="#e2a838" />
                    <stop offset="50%" stopColor="#fff3b8" />
                    <stop offset="78%" stopColor="#d9931e" />
                    <stop offset="100%" stopColor="#fef08a" />
                </linearGradient>
                <radialGradient id={`${id}glowL`} cx="12%" cy="50%" r="28%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity=".24" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}glowR`} cx="88%" cy="50%" r="26%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity=".18" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
            </defs>

            <g clipPath={`url(#${id}clip)`}>
                <path d={canopyPath} fill={`url(#${id}canopy)`} />
                <rect width="1280" height="64" filter={`url(#${id}silk)`} />
                <rect width="1280" height="64" fill={`url(#${id}glowL)`} />
                <rect width="1280" height="64" fill={`url(#${id}glowR)`} />

                {/* Flowing Vietnamese mây sóng cloud-wave & lotus-petal gold filigree */}
                <g fill="none" stroke="#fde68a" strokeOpacity=".13" strokeWidth="1.2">
                    <path d="M0 44 Q80 26 160 44 T320 44 T480 44 T640 44 T800 44 T960 44 T1120 44 T1280 44" />
                    <path d="M-40 53 Q40 38 120 53 T280 53 T440 53 T600 53 T760 53 T920 53 T1080 53 T1240 53" strokeOpacity=".08" />
                </g>

                {/* Subtle twinkling constellation stars across the silk sky */}
                <g fill="#fef3c7">
                    <circle cx="190" cy="16" r="1.4" opacity=".55" />
                    <circle cx="345" cy="14" r="1.1" opacity=".4" />
                    <circle cx="515" cy="13" r="1.5" opacity=".45" />
                    <circle cx="770" cy="15" r="1.2" opacity=".45" />
                    <circle cx="940" cy="13" r="1.4" opacity=".5" />
                    <circle cx="1095" cy="17" r="1.1" opacity=".45" />
                </g>

                {/* Openwork lotus petal curls at left & right eaves */}
                <g fill="none" stroke="#f6cf6f" strokeWidth="1.1" opacity=".42">
                    <path d="M 14 14 C 24 14, 30 18, 34 24 C 25 24, 18 20, 14 14 Z" />
                    <path d="M 1266 14 C 1256 14, 1250 18, 1246 24 C 1255 24, 1262 20, 1266 14 Z" />
                </g>

                {/* Sweeping silk-moonlight specular sheen */}
                <rect className="ltb-rail-shine" x="-110" y="0" width="48" height="64" fill="#fff7d6" opacity=".12" />
            </g>

            {/* Gold-leaf pagoda roof ridge & graceful scalloped lower trim */}
            <path d={canopyPath} fill="none" stroke={`url(#${id}goldLeaf)`} strokeWidth="2.1" />
            <path
                d="M 32 58 Q 640 62 1248 58"
                fill="none"
                stroke="#fef08a"
                strokeWidth=".9"
                strokeDasharray="6 6"
                opacity=".38"
            />
        </svg>
    );
}

/** Orbiting brass celestial ring crest around a glowing paw medallion (interactive brand emblem). */
export function OrbitingBrandCrest({ burstKey = 0 }: { burstKey?: number }) {
    const id = useSvgKey();
    return (
        <svg
            key={burstKey}
            width="42"
            height="42"
            viewBox="0 0 48 48"
            className={`block shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${burstKey > 0 ? "ltb-crest-pop" : ""}`}
            aria-hidden="true"
        >
            <defs>
                <radialGradient id={`${id}core`} cx="45%" cy="38%" r="60%">
                    <stop offset="0%" stopColor="#fffef0" />
                    <stop offset="48%" stopColor="#fcd34d" />
                    <stop offset="100%" stopColor="#d97706" />
                </radialGradient>
            </defs>
            <g className="ltb-orbit-cw">
                <circle cx="24" cy="24" r="21.5" fill="none" stroke="#fde047" strokeWidth="1.3" strokeDasharray="4 4" opacity=".8" />
                <circle cx="45.5" cy="24" r="2.2" fill="#fef08a" stroke="#78350f" strokeWidth=".8" />
            </g>
            <g className="ltb-orbit-ccw">
                <circle cx="24" cy="24" r="18" fill="none" stroke="#6ee7b7" strokeWidth=".9" strokeDasharray="5 5" opacity=".55" />
            </g>
            <circle cx="24" cy="24" r="14.5" fill={`url(#${id}core)`} stroke="#78350f" strokeWidth="1.8" />
            {/* Paw silhouette */}
            <ellipse cx="18.6" cy="20.6" rx="2.1" ry="2.7" transform="rotate(-15 18.6 20.6)" fill="#451a03" />
            <ellipse cx="24" cy="18.2" rx="2.1" ry="2.8" fill="#451a03" />
            <ellipse cx="29.4" cy="20.6" rx="2.1" ry="2.7" transform="rotate(15 29.4 20.6)" fill="#451a03" />
            <path d="M19.2 27.6C19.2 24.8 21.3 23.4 24 23.4C26.7 23.4 28.8 24.8 28.8 27.6C28.8 29.9 26.8 31.2 24 30.8C21.2 31.2 19.2 29.9 19.2 27.6Z" fill="#451a03" />
        </svg>
    );
}

export type LobbyNavIconKind =
    | "single"
    | "multi"
    | "party"
    | "community"
    | "review"
    | "quiz"
    | "learn"
    | "shop"
    | "news"
    | "event";

/** Bespoke Lantern-Sky handcrafted SVG icons for every topbar item (zero raw emojis!). */
export function NavLanternIcon({ kind, size = 18 }: { kind: LobbyNavIconKind; size?: number }) {
    const cls = "shrink-0";
    if (kind === "single") {
        // Brass globe compass
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="#0ea5e9" stroke="#5c3105" strokeWidth="1.6" />
                <path d="M6.5 9.5 Q10 6.5 13 9 Q11.5 14 7.5 14.5 Z" fill="#22c55e" />
                <path d="M14 13 Q17 11.5 19.5 13.5 Q18 17.5 14.5 17 Z" fill="#4ade80" />
                <ellipse cx="12" cy="12" rx="9" ry="3.4" stroke="#fef08a" strokeWidth="1.1" opacity=".8" />
                <circle cx="12" cy="12" r="9" stroke="#5c3105" strokeWidth="1.5" />
            </svg>
        );
    }
    if (kind === "multi") {
        // Twin crossed explorer lanterns
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <rect x="4" y="6" width="7.5" height="10" rx="3.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
                <rect x="12.5" y="8" width="7.5" height="10" rx="3.5" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.4" />
                <path d="M7.7 4V6M16.2 6V8" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }
    if (kind === "party") {
        // Campfire tent & lantern
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <path d="M3 19L12 5L21 19H3Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M9.5 19L12 13L14.5 19H9.5Z" fill="#451a03" />
                <circle cx="12" cy="4" r="1.6" fill="#fef08a" />
            </svg>
        );
    }
    if (kind === "community") {
        // Constellation of 3 glowing lanterns
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <path d="M6 15L12 7L18 15" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="2 2" />
                <circle cx="12" cy="7" r="3.2" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
                <circle cx="6" cy="15.5" r="2.8" fill="#6ee7b7" stroke="#065f46" strokeWidth="1.2" />
                <circle cx="18" cy="15.5" r="2.8" fill="#fda4af" stroke="#9f1239" strokeWidth="1.2" />
            </svg>
        );
    }
    if (kind === "review") {
        // Golden memory-compass medallion
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" fill="#1e2959" stroke="#f6cf6f" strokeWidth="1.8" />
                <polygon points="12,4.5 14.5,12 12,13.6 9.5,12" fill="#f43f5e" />
                <polygon points="12,19.5 14.5,12 12,10.4 9.5,12" fill="#fef3c7" />
                <circle cx="12" cy="12" r="1.6" fill="#fbbf24" />
            </svg>
        );
    }
    if (kind === "quiz") {
        // Glowing lightning-lotus quiz emblem
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.6" />
                <path
                    d="M13.2 4.5L7.5 13H12L10.8 19.5L16.5 11H12L13.2 4.5Z"
                    fill="#fde047"
                    stroke="#92400e"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                />
            </svg>
        );
    }
    if (kind === "learn") {
        // Open glowing Earth-Lab almanac book
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <path
                    d="M3.5 6.5C6.5 5.5 9.8 6 12 7.8C14.2 6 17.5 5.5 20.5 6.5V18.2C17.5 17.2 14.2 17.6 12 19.4C9.8 17.6 6.5 17.2 3.5 18.2V6.5Z"
                    fill="#fef3c7"
                    stroke="#d9931e"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
                <path d="M12 7.8V19.4" stroke="#b45309" strokeWidth="1.4" />
                <circle cx="12" cy="5.5" r="2.2" fill="#38bdf8" stroke="#fef08a" strokeWidth="1" />
            </svg>
        );
    }
    if (kind === "shop") {
        // Miniature crimson-and-gold Hội An market silk lantern
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <path d="M7.5 6.5 C4 9.5, 4 15, 7.5 18 L16.5 18 C20 15, 20 9.5, 16.5 6.5 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.5" />
                <ellipse cx="12" cy="12.2" rx="3.4" ry="4.5" fill="#fef08a" opacity=".85" />
                <rect x="8" y="4.5" width="8" height="2.4" rx="1" fill="#e2a838" stroke="#5c3105" strokeWidth=".9" />
                <rect x="8.5" y="17.5" width="7" height="2" rx="1" fill="#e2a838" stroke="#5c3105" strokeWidth=".9" />
                <path d="M12 19.6V22.5" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
        );
    }
    if (kind === "news") {
        // Rolled parchment scroll with red wax seal
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
                <path d="M5 7C5 5.5 6.2 4.5 7.5 4.5H17.5C18.8 4.5 20 5.5 20 7V17C20 18.5 18.8 19.5 17.5 19.5H7.5C6.2 19.5 5 18.5 5 17V7Z" fill="#fef3c7" stroke="#c9912c" strokeWidth="1.5" />
                <path d="M8.5 9H16.5M8.5 12.5H14.5" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="16.5" cy="15.8" r="3" fill="#dc2626" stroke="#fde68a" strokeWidth="1" />
            </svg>
        );
    }
    // event: lacquer gift box
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
            <rect x="4" y="9.5" width="16" height="10.5" rx="2" fill="#dc2626" stroke="#fde68a" strokeWidth="1.5" />
            <rect x="3" y="6.5" width="18" height="3.8" rx="1.2" fill="#ef4444" stroke="#fde68a" strokeWidth="1.3" />
            <path d="M12 6.5V20" stroke="#fde047" strokeWidth="2.4" />
        </svg>
    );
}

/** Tiny bulbous silk micro-lantern that hangs and sways gently beneath a hovered/active tab. */
export function HangingMicroLantern() {
    return (
        <svg
            width="14"
            height="18"
            viewBox="0 0 16 20"
            fill="none"
            aria-hidden="true"
            className="ltb-sway pointer-events-none"
        >
            <line x1="8" y1="0" x2="8" y2="3" stroke="#fde68a" strokeWidth="1.3" />
            <path d="M4.5 4 C1.5 6.5, 1.5 11.5, 4.5 14 L11.5 14 C14.5 11.5, 14.5 6.5, 11.5 4 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
            <ellipse cx="8" cy="9" rx="2.6" ry="3.4" fill="#fffbeb" opacity=".88" />
            <rect x="5" y="2.8" width="6" height="1.8" rx=".8" fill="#78350f" />
            <rect x="5.4" y="13.6" width="5.2" height="1.6" rx=".8" fill="#78350f" />
            <line x1="8" y1="15.4" x2="8" y2="19.5" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

/** Tactile embossed brass level coin medallion (replaces generic pack level sprite). */
export function BrassLevelCoin({ level }: { level: number }) {
    return (
        <span className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fff5c0] via-[#f5b324] to-[#b46d0c] shadow-[0_0_0_1.5px_#6b3b06,0_2px_4px_rgba(0,0,0,0.45)]">
            <span className="font-game text-xs font-black leading-none text-[#3d1f02]">{level}</span>
        </span>
    );
}

/** Custom flipping golden paw coin icon for the coins counter pill. */
export function GoldPawCoinSvg({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="ltb-coin-flip shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="7.5" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            <ellipse cx="8.6" cy="10" rx="1.4" ry="1.9" transform="rotate(-14 8.6 10)" fill="#78350f" />
            <ellipse cx="12" cy="8.4" rx="1.4" ry="1.9" fill="#78350f" />
            <ellipse cx="15.4" cy="10" rx="1.4" ry="1.9" transform="rotate(14 15.4 10)" fill="#78350f" />
            <path d="M9 14.4C9 12.6 10.3 11.7 12 11.7C13.7 11.7 15 12.6 15 14.4C15 15.9 13.7 16.8 12 16.5C10.3 16.8 9 15.9 9 14.4Z" fill="#78350f" />
        </svg>
    );
}
