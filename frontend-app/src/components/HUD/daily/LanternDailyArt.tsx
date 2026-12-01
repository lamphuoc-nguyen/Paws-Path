import { useId } from "react";
import type { CSSProperties } from "react";

import type { DailyQuestCode } from "../../../services/dailyApi";
import { LANTERN_ASSETS } from "./dailyAssets";

function useSvgKey(): string {
    return "dl" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Physical Lacquered Rosewood-Indigo & Bolted Brass Almanac Cabinet Frame.
 * Crafted to match EarthLab's `LabCabinetFrame` & PlayerHud's `TicketPaper`:
 *   - Real SVG `<feTurbulence>` lacquer-wood grain on the bevelled outer bezel
 *   - Real SVG `<feTurbulence>` mulberry "Giấy Dó" paper fibers & speckle on the inner parchment mat
 *   - Faint etched lotus & celestial-compass watermarks + warm aged radial vignette
 *   - Sweeping foil specular shine + 4 bolted Vietnamese cloud-scroll brass corner plates with rivets
 */
export function LanternAlmanacFrame() {
    const id = useSvgKey();
    return (
        <svg className="dl-frame-bg" viewBox="0 0 420 740" preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <clipPath id={`${id}inner`}>
                    <rect x="9" y="9" width="402" height="722" rx="14" />
                </clipPath>
                {/* Procedural lacquer-rosewood grain for the bevelled frame */}
                <filter id={`${id}wood`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".014 .32" numOctaves="3" seed="29" />
                    <feColorMatrix values="0 0 0 0 .14 0 0 0 0 .09 0 0 0 0 .28 0 0 0 1.15 -.32" />
                </filter>
                {/* Procedural handmade Giấy Dó paper fibers */}
                <filter id={`${id}fibers`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".015 .38" numOctaves="2" seed="11" />
                    <feColorMatrix values="0 0 0 0 .54 0 0 0 0 .37 0 0 0 0 .15 0 0 0 .18 0" />
                </filter>
                {/* Fine paper speckle grain */}
                <filter id={`${id}grain`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".88" numOctaves="3" stitchTiles="stitch" />
                    <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .08 0 0 0 1 0" />
                </filter>
                <linearGradient id={`${id}frameGrad`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style={{ stopColor: "var(--dl-lacquer-hi)" }} />
                    <stop offset="50%" style={{ stopColor: "var(--dl-lacquer-mid)" }} />
                    <stop offset="100%" style={{ stopColor: "var(--dl-lacquer-lo)" }} />
                </linearGradient>
                <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff5c0" />
                    <stop offset="48%" stopColor="#e2a838" />
                    <stop offset="100%" stopColor="#855110" />
                </linearGradient>
                <radialGradient id={`${id}vig`} cx=".5" cy=".55" r=".72">
                    <stop offset=".5" stopColor="#000" stopOpacity="0" />
                    <stop offset="1" stopColor="#5a3008" stopOpacity=".28" />
                </radialGradient>
            </defs>

            {/* Outer Bevelled Rosewood-Indigo Lacquer Frame + Procedural Grain */}
            <rect
                x="1.5"
                y="1.5"
                width="417"
                height="737"
                rx="21"
                fill={`url(#${id}frameGrad)`}
                stroke="#d9a441"
                strokeWidth="2.4"
            />
            <rect x="2" y="2" width="416" height="736" rx="20" filter={`url(#${id}wood)`} opacity=".62" />

            {/* Recessed Handmade Giấy Dó Parchment Mat */}
            <g clipPath={`url(#${id}inner)`}>
                <rect x="9" y="9" width="402" height="722" style={{ fill: "var(--dl-paper)" }} />
                {/* Etched lotus petals & celestial orbit watermarks */}
                <g style={{ stroke: "var(--dl-paper-rule)" }} strokeWidth=".9" fill="none" opacity=".28">
                    <circle cx="360" cy="640" r="108" strokeDasharray="3 4" />
                    <circle cx="360" cy="640" r="68" />
                    <path d="M360 584 c16 28 16 64 0 88 c-16 -24 -16 -60 0 -88 Z" />
                    <path d="M312 640 c28 -16 64 -16 96 0 c-28 16 -64 16 -96 0 Z" />
                    <ellipse cx="64" cy="430" rx="90" ry="48" strokeDasharray="4 5" />
                </g>
                <rect x="9" y="9" width="402" height="722" filter={`url(#${id}fibers)`} />
                <rect x="9" y="9" width="402" height="722" filter={`url(#${id}grain)`} opacity=".18" />
                <rect x="9" y="9" width="402" height="722" fill={`url(#${id}vig)`} />
                <rect className="dl-mat-shine" x="-120" y="0" width="46" height="760" fill="#fff7d6" opacity=".16" />
            </g>

            {/* Inner Gold-Trimmed Bezel Border */}
            <rect x="9" y="9" width="402" height="722" rx="14" fill="none" stroke="#6a3e0d" strokeWidth="1.8" opacity=".82" />
            <rect x="11.5" y="11.5" width="397" height="717" rx="12.5" fill="none" stroke="#e2a838" strokeWidth="1" opacity=".6" />

            {/* 4 Delicate Vietnamese Openwork Cloud-Scroll & Lotus Corner Filigrees (no industrial bolts!) */}
            <g fill="none" stroke={`url(#${id}brass)`} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                {/* Top-left cloud & lotus curl */}
                <path d="M8 38 C8 14, 14 8, 38 8" />
                <path d="M12 24 C16 14, 22 12, 30 14 C23 18, 18 22, 12 24 Z" fill={`url(#${id}brass)`} fillOpacity=".65" strokeWidth="1.1" />
                {/* Top-right cloud & lotus curl */}
                <path d="M412 38 C412 14, 406 8, 382 8" />
                <path d="M408 24 C404 14, 398 12, 390 14 C397 18, 402 22, 408 24 Z" fill={`url(#${id}brass)`} fillOpacity=".65" strokeWidth="1.1" />
                {/* Bottom-left cloud & lotus curl */}
                <path d="M8 702 C8 726, 14 732, 38 732" />
                <path d="M12 716 C16 726, 22 728, 30 726 C23 722, 18 718, 12 716 Z" fill={`url(#${id}brass)`} fillOpacity=".65" strokeWidth="1.1" />
                {/* Bottom-right cloud & lotus curl */}
                <path d="M412 702 C412 726, 406 732, 382 732" />
                <path d="M408 716 C404 726, 398 728, 390 726 C397 722, 402 718, 408 716 Z" fill={`url(#${id}brass)`} fillOpacity=".65" strokeWidth="1.1" />
            </g>
        </svg>
    );
}

/**
 * Interactive Celestial Lantern Astrolabe Centerpiece (mirrors EarthLab's SpinningEarthCore!):
 * Counter-rotating golden astrolabe degree rings orbit our AI-generated glowing silk paw lantern.
 */
export function CelestialLanternHero({
    burstKey = 0,
    size = 64,
}: {
    burstKey?: number;
    size?: number;
}) {
    const id = useSvgKey();
    return (
        <div
            className="relative inline-flex shrink-0 items-center justify-center"
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            {/* Orbiting Brass Celestial Rings SVG */}
            <svg
                key={burstKey}
                width={size}
                height={size}
                viewBox="0 0 88 88"
                className={`pointer-events-none absolute inset-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] ${
                    burstKey > 0 ? "dl-core-burst" : ""
                }`}
            >
                <defs>
                    <radialGradient id={`${id}halo`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fde047" stopOpacity=".45" />
                        <stop offset="70%" stopColor="#f59e0b" stopOpacity=".12" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <circle cx="44" cy="44" r="42" fill={`url(#${id}halo)`} />
                <g className="dl-orbit-cw">
                    <circle
                        cx="44"
                        cy="44"
                        r="40"
                        fill="none"
                        stroke="#fde047"
                        strokeWidth="1.5"
                        strokeDasharray="5 5"
                        opacity=".8"
                    />
                    <circle cx="84" cy="44" r="3.1" fill="#fef08a" stroke="#78350f" strokeWidth="1" />
                    <circle cx="4" cy="44" r="2.2" fill="#fbbf24" stroke="#78350f" strokeWidth=".8" />
                </g>
                <g className="dl-orbit-ccw">
                    <circle
                        cx="44"
                        cy="44"
                        r="34.5"
                        fill="none"
                        stroke="#6ee7b7"
                        strokeWidth="1"
                        strokeDasharray="7 6"
                        opacity=".6"
                    />
                    <circle cx="44" cy="9.5" r="2.1" fill="#a7f3d0" />
                </g>
            </svg>

            {/* AI-Generated Silk Paw Lantern Framed inside a Hammered Brass Medallion */}
            <div
                className="dl-anim-bob relative overflow-hidden rounded-full border-2 border-[#f6cf6f] bg-[#161b38] shadow-[inset_0_0_8px_rgba(254,240,138,0.45)]"
                style={{ width: size * 0.72, height: size * 0.72 }}
            >
                <img
                    src={LANTERN_ASSETS.hero}
                    alt=""
                    draggable={false}
                    className="h-full w-full scale-110 object-cover"
                />
            </div>
        </div>
    );
}

/**
 * True Sculpted Bulbous Vietnamese Hội An Silk Lantern SVG backdrop for each DayTile!
 * Features procedural `<feTurbulence>` silk weave texture, curved bamboo ribs, carved brass
 * top/bottom finials, glowing inner candle core, and an independently swaying silk tassel.
 */
export function SculptedSilkLanternBg({
    status,
}: {
    status: "TODAY" | "CLAIMED" | "UPCOMING";
}) {
    const id = useSvgKey();
    const isToday = status === "TODAY";
    const isClaimed = status === "CLAIMED";

    const bodyPath = "M 18 14 C 3 22, 1 56, 18 68 L 46 68 C 63 56, 61 22, 46 14 Z";

    return (
        <svg
            viewBox="0 0 64 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
        >
            <defs>
                <clipPath id={`${id}clip`}>
                    <path d={bodyPath} />
                </clipPath>
                {/* Procedural fine silk-brocade weave texture */}
                <filter id={`${id}silk`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".55 .22" numOctaves="2" seed={isToday ? 7 : 19} />
                    <feColorMatrix
                        values={
                            isToday
                                ? "0 0 0 0 .95 0 0 0 0 .62 0 0 0 0 .12 0 0 0 .28 0"
                                : isClaimed
                                  ? "0 0 0 0 .12 0 0 0 0 .75 0 0 0 0 .52 0 0 0 .24 0"
                                  : "0 0 0 0 .45 0 0 0 0 .52 0 0 0 0 .88 0 0 0 .22 0"
                        }
                    />
                </filter>
                <radialGradient id={`${id}core`} cx="50%" cy="48%" r="55%">
                    {isToday ? (
                        <>
                            <stop offset="0%" stopColor="#fffef0" />
                            <stop offset="46%" stopColor="#fcd34d" />
                            <stop offset="82%" stopColor="#ea580c" />
                            <stop offset="100%" stopColor="#9a3412" />
                        </>
                    ) : isClaimed ? (
                        <>
                            <stop offset="0%" stopColor="#6ee7b7" />
                            <stop offset="55%" stopColor="#059669" />
                            <stop offset="100%" stopColor="#064e3b" />
                        </>
                    ) : (
                        <>
                            <stop offset="0%" stopColor="#3b4885" />
                            <stop offset="65%" stopColor="#1e2652" />
                            <stop offset="100%" stopColor="#121736" />
                        </>
                    )}
                </radialGradient>
                <linearGradient id={`${id}cap`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#925810" />
                    <stop offset="45%" stopColor="#fef08a" />
                    <stop offset="100%" stopColor="#784208" />
                </linearGradient>
            </defs>

            {/* Hanging gold silk cord */}
            <line x1="32" y1="0" x2="32" y2="11" stroke="#fde68a" strokeWidth="1.6" opacity=".75" />

            {/* Lantern Bulbous Body */}
            <g clipPath={`url(#${id}clip)`}>
                <path d={bodyPath} fill={`url(#${id}core)`} />
                {/* Procedural woven silk texture */}
                <rect x="0" y="12" width="64" height="58" filter={`url(#${id}silk)`} />
                {/* Curved bamboo lantern ribs */}
                <g
                    fill="none"
                    stroke={isToday ? "#9a3412" : isClaimed ? "#a7f3d0" : "#93c5fd"}
                    strokeOpacity={isToday ? ".38" : ".24"}
                    strokeWidth="1.15"
                >
                    <path d="M 21 14 C 11 26, 11 54, 21 68" />
                    <path d="M 32 14 L 32 68" />
                    <path d="M 43 14 C 53 26, 53 54, 43 68" />
                </g>
                {/* Delicate cloud filigree arc */}
                <path
                    d="M 8 56 Q 20 50 32 56 T 56 56"
                    fill="none"
                    stroke="#fef08a"
                    strokeOpacity={isToday ? ".42" : ".2"}
                    strokeWidth="1"
                />
                {/* Soft inner specular highlight */}
                <ellipse
                    cx="23"
                    cy="29"
                    rx="7"
                    ry="11"
                    fill="#ffffff"
                    opacity={isToday ? ".3" : ".12"}
                    transform="rotate(-14 23 29)"
                />
            </g>

            {/* Sculpted Lantern Outline */}
            <path
                d={bodyPath}
                fill="none"
                stroke={isToday ? "#fef08a" : isClaimed ? "#6ee7b7" : "#818cf8"}
                strokeOpacity={isToday ? ".95" : ".65"}
                strokeWidth="1.8"
            />

            {/* Top & Bottom Hammered Brass Finials */}
            <rect x="17" y="9.5" width="30" height="5" rx="2.2" fill={`url(#${id}cap)`} stroke="#4e2c06" strokeWidth="1" />
            <rect x="19" y="66.5" width="26" height="4.5" rx="2" fill={`url(#${id}cap)`} stroke="#4e2c06" strokeWidth="1" />

            {/* Swaying Silk Tassel & Knot */}
            <g className="dl-anim-tassel">
                <circle cx="32" cy="73.5" r="2.4" fill={isToday ? "#dc2626" : isClaimed ? "#10b981" : "#6366f1"} stroke="#fde68a" strokeWidth=".9" />
                <path
                    d="M 30 76 L 28.5 87 M 32 76 L 32 89 M 34 76 L 35.5 87"
                    stroke={isToday ? "#f59e0b" : isClaimed ? "#34d399" : "#818cf8"}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </g>
        </svg>
    );
}

/** Tiny glowing floating sky-lantern gliding along the dashed quest progress track (like PlayerHud's Plane). */
export function MiniLanternRider({ completed = false }: { completed?: boolean }) {
    return (
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <path
                d="M7 6 C4 9, 4 15, 7 18 L17 18 C20 15, 20 9, 17 6 Z"
                fill={completed ? "#10b981" : "#fbbf24"}
                stroke={completed ? "#065f46" : "#9a3412"}
                strokeWidth="1.5"
            />
            <ellipse cx="12" cy="12" rx="3.2" ry="4.2" fill={completed ? "#d1fae5" : "#fffbeb"} opacity=".9" />
            <rect x="7.5" y="4.2" width="9" height="2.4" rx="1" fill="#78350f" />
            <rect x="8.5" y="17.4" width="7" height="2" rx="1" fill="#78350f" />
            <path d="M12 19.5 V23" stroke={completed ? "#059669" : "#dc2626"} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}

/** Living flickering amber spirit flame for the streak pill. */
export function SpiritFlameSvg({ active = false, flared = false }: { active?: boolean; flared?: boolean }) {
    const id = useSvgKey();
    return (
        <svg
            className={`h-5 w-5 shrink-0 transition-transform duration-300 ${active ? "dl-anim-flame" : ""} ${flared ? "scale-125" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={`${id}-outer`} x1="12" y1="2" x2="12" y2="21" gradientUnits="userSpaceOnUse">
                    <stop stopColor={active ? "#FEF08A" : "#CBD5E1"} />
                    <stop offset="0.52" stopColor={active ? "#F97316" : "#94A3B8"} />
                    <stop offset="1" stopColor={active ? "#DC2626" : "#64748B"} />
                </linearGradient>
                <linearGradient id={`${id}-core`} x1="12" y1="10" x2="12" y2="19.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFFBEB" />
                    <stop offset="1" stopColor={active ? "#FDE047" : "#E2E8F0"} />
                </linearGradient>
            </defs>
            <path
                d="M12.2 2C12.2 2 18 6.9 18 12.8C18 16.9 15.3 20.5 12 20.5C8.7 20.5 6 16.9 6 12.8C6 10.4 7.1 8.2 8.6 6.6C8.5 8.6 9.3 9.7 10.6 10.2C10.1 7.2 10.8 4.2 12.2 2Z"
                fill={`url(#${id}-outer)`}
            />
            <path
                d="M12 10.6C12 10.6 14.8 13.1 14.8 15.9C14.8 17.8 13.6 19.3 12 19.3C10.4 19.3 9.2 17.8 9.2 15.9C9.2 14.1 10.5 12.2 12 10.6Z"
                fill={`url(#${id}-core)`}
            />
        </svg>
    );
}

export type LanternRewardKind = "pawCoin" | "sparkleHint" | "jadeShield" | "starWhisper" | "gift" | "lacquerChest";

/** Custom Lantern-Sky miniature reward iconography. */
export function LanternRewardIcon({
    kind,
    size = 20,
    dimmed = false,
}: {
    kind: LanternRewardKind;
    size?: number;
    dimmed?: boolean;
}) {
    const cls = `shrink-0 ${dimmed ? "opacity-70" : ""}`;
    if (kind === "pawCoin") {
        return (
            <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="7.6" fill="#FBBF24" stroke="#B45309" strokeWidth="0.9" />
                <ellipse cx="8.6" cy="10" rx="1.4" ry="1.9" transform="rotate(-14 8.6 10)" fill="#78350F" />
                <ellipse cx="12" cy="8.4" rx="1.4" ry="1.9" fill="#78350F" />
                <ellipse cx="15.4" cy="10" rx="1.4" ry="1.9" transform="rotate(14 15.4 10)" fill="#78350F" />
                <path
                    d="M9 14.4C9 12.6 10.3 11.7 12 11.7C13.7 11.7 15 12.6 15 14.4C15 15.9 13.7 16.8 12 16.5C10.3 16.8 9 15.9 9 14.4Z"
                    fill="#78350F"
                />
            </svg>
        );
    }
    if (kind === "sparkleHint") {
        return (
            <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" fill="#E11D48" stroke="#FFE4E6" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="5.3" fill="#FFF1F2" />
                <path d="M12 8.2L13 11L15.8 12L13 13L12 15.8L11 13L8.2 12L11 11L12 8.2Z" fill="#E11D48" />
            </svg>
        );
    }
    if (kind === "jadeShield") {
        return (
            <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M12 2.8L19.5 6V11.8C19.5 16.6 16.2 20.1 12 21.5C7.8 20.1 4.5 16.6 4.5 11.8V6L12 2.8Z"
                    fill="#10B981"
                    stroke="#FDE68A"
                    strokeWidth="1.7"
                />
                <path
                    d="M12 5.4L17 7.5V11.8C17 15.2 14.8 17.8 12 19C9.2 17.8 7 15.2 7 11.8V7.5L12 5.4Z"
                    fill="#6EE7B7"
                />
                <path d="M12 8L13.2 11L16.2 11.5L13.8 13.5L14.5 16.5L12 14.8L9.5 16.5L10.2 13.5L7.8 11.5L10.8 11L12 8Z" fill="#FEF9C3" />
            </svg>
        );
    }
    if (kind === "starWhisper") {
        return (
            <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M12 2.6L14.9 8.5L21.4 9.4L16.7 14L17.8 20.5L12 17.4L6.2 20.5L7.3 14L2.6 9.4L9.1 8.5L12 2.6Z"
                    fill="#FDE047"
                    stroke="#B45309"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="2.2" fill="#FFFBEB" />
            </svg>
        );
    }
    if (kind === "lacquerChest") {
        return (
            <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3.5" y="10" width="17" height="10" rx="2.4" fill="#991B1B" stroke="#FBBF24" strokeWidth="1.5" />
                <path d="M3.5 10.5C3.5 7.2 6.8 5 12 5C17.2 5 20.5 7.2 20.5 10.5H3.5Z" fill="#B91C1C" stroke="#FBBF24" strokeWidth="1.5" />
                <rect x="9.8" y="9.5" width="4.4" height="5" rx="1.4" fill="#FDE047" stroke="#92400E" strokeWidth="1.1" />
                <circle cx="12" cy="12" r="1" fill="#78350F" />
            </svg>
        );
    }
    return (
        <svg width={size} height={size} className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="9.5" width="16" height="11" rx="2" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.5" />
            <rect x="3" y="6.5" width="18" height="4" rx="1.3" fill="#EF4444" stroke="#FDE68A" strokeWidth="1.4" />
            <path d="M12 6.5V20.5" stroke="#FDE047" strokeWidth="2.4" />
            <path d="M12 6.5C10.5 4.2 7.5 3.6 7.5 5.4C7.5 6.4 9.5 6.5 12 6.5Z" fill="#FDE047" />
            <path d="M12 6.5C13.5 4.2 16.5 3.6 16.5 5.4C16.5 6.4 14.5 6.5 12 6.5Z" fill="#FDE047" />
        </svg>
    );
}

/** Delicate golden lock emblem for upcoming lanterns. */
export function LanternLockSvg({ size = 12 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M5 7V5.2C5 3.5 6.3 2.2 8 2.2C9.7 2.2 11 3.5 11 5.2V7" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="3.2" y="6.8" width="9.6" height="7" rx="2" fill="#1E254D" stroke="#E4B04A" strokeWidth="1.4" />
            <circle cx="8" cy="10.2" r="1.2" fill="#FDE047" />
        </svg>
    );
}

/** Luminous XP star shard badge for quest reward pills. */
export function LanternXpGemSvg({ size = 14 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
            <path
                d="M10 1.5L17 7.5L13.5 18.5H6.5L3 7.5L10 1.5Z"
                fill="#38BDF8"
                stroke="#E0F2FE"
                strokeWidth="1.3"
                strokeLinejoin="round"
            />
            <path d="M10 1.5L13.5 8L10 18.5L6.5 8L10 1.5Z" fill="#7DD3FC" opacity="0.85" />
        </svg>
    );
}

/**
 * Hand-poured organic crimson-and-gold Wax Check Seal with swaying silk ribbons & specular gloss
 * (matches PlayerHud's WaxSeal craftsmanship!).
 */
export function LotusCheckSeal({
    label,
    animate = false,
    size = 38,
    ribbons = true,
}: {
    label: string;
    animate?: boolean;
    size?: number;
    ribbons?: boolean;
}) {
    const id = useSvgKey();
    const blob =
        "M22 3 C28 2 32 6 36 7 C42 9 43 14 42 18 C45 23 43 29 39 32 C37 37 31 38 27 39 C22 42 17 40 13 38 C8 36 4 32 3 27 C1 22 2 17 5 13 C6 7 11 5 16 4 C18 3 20 3 22 3 Z";
    return (
        <span
            className={`inline-flex shrink-0 items-center justify-center ${animate ? "dl-anim-seal" : ""}`}
            style={{ width: size, height: ribbons ? size * 1.08 : size }}
            title={label}
        >
            <svg viewBox={ribbons ? "0 0 46 50" : "0 0 46 44"} className="h-full w-full" aria-hidden="true">
                <defs>
                    <radialGradient id={`${id}wax`} cx=".35" cy=".3" r=".76">
                        <stop offset="0%" stopColor="#f87171" />
                        <stop offset="54%" stopColor="#b91c1c" />
                        <stop offset="100%" stopColor="#7f1d1d" />
                    </radialGradient>
                </defs>
                {ribbons && (
                    <g className="dl-anim-tassel">
                        <path d="M15 33 L11 49 L18 45 L21 50 L23 35 Z" fill="#d97706" stroke="#78350f" strokeWidth=".7" />
                        <path d="M29 33 L35 49 L28 45 L25 50 L23 35 Z" fill="#f59e0b" stroke="#78350f" strokeWidth=".7" />
                    </g>
                )}
                <path d={blob} fill={`url(#${id}wax)`} />
                <circle cx="23" cy="21" r="13.5" fill="none" stroke="#7f1d1d" strokeWidth="1.8" />
                <circle cx="23" cy="21" r="11.5" fill="none" stroke="#fde68a" strokeWidth="1" strokeDasharray="3 2" opacity=".75" />
                <path
                    d="M16 21.5 L20.8 26.2 L30.5 16"
                    fill="none"
                    stroke="#fef3c7"
                    strokeWidth="3.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <ellipse
                    className="dl-anim-gloss"
                    cx="17"
                    cy="13"
                    rx="5.5"
                    ry="2.8"
                    fill="#fff"
                    opacity="0"
                    transform="rotate(-28 17 13)"
                />
            </svg>
            <span className="sr-only">{label}</span>
        </span>
    );
}

/** Sculpted Hanging Jade Guardian Amulet Charm with silk knot & periodic specular sheen. */
export function JadeAmuletPendant({ filled }: { filled: boolean }) {
    const id = useSvgKey();
    return (
        <svg
            viewBox="0 0 34 40"
            className={`h-9 w-8 shrink-0 transition-all duration-300 ${
                filled ? "dl-anim-jade dl-anim-sway" : "opacity-40 grayscale"
            }`}
            aria-hidden="true"
        >
            <defs>
                <radialGradient id={`${id}jade`} cx=".35" cy=".3" r=".72">
                    <stop offset="0%" stopColor="#a7f3d0" />
                    <stop offset="50%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#065f46" />
                </radialGradient>
            </defs>
            {/* Red silk lucky knot */}
            <path d="M17 2 C12 2 11 7 15 8 C11 9 13 12 17 10 C21 12 23 9 19 8 C23 7 22 2 17 2 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth=".8" />
            {/* Gold-framed jade shield */}
            <path
                d="M17 10 L29 14.5 V23 C29 30 23.5 35.5 17 38 C10.5 35.5 5 30 5 23 V14.5 L17 10 Z"
                fill={`url(#${id}jade)`}
                stroke="#f6cf6f"
                strokeWidth="2.2"
            />
            <path
                d="M17 13.5 L25.5 16.8 V23 C25.5 28 21.6 32 17 34 C12.4 32 8.5 28 8.5 23 V16.8 L17 13.5 Z"
                fill="none"
                stroke="#fef08a"
                strokeWidth=".9"
                opacity=".7"
            />
            <path d="M17 17.5 L18.7 21.8 L23 22.4 L19.6 25.3 L20.6 29.6 L17 27.3 L13.4 29.6 L14.4 25.3 L11 22.4 L15.3 21.8 Z" fill="#fef9c3" />
            <ellipse
                className={filled ? "dl-anim-gloss" : ""}
                cx="13"
                cy="19"
                rx="3.5"
                ry="6"
                fill="#fff"
                opacity="0"
                transform="rotate(-22 13 19)"
            />
        </svg>
    );
}

/**
 * Matching gold-filigree lotus quest medallions for all 3 daily quests:
 * - LOGIN: AI-generated watercolor gold-filigree tea medallion (`quest-tea.jpg`)
 * - DISCOVER: Hand-crafted ruby dragon-fruit cactus & fireflies inside matching gold lotus frame
 * - PROVINCES: Hand-crafted coastal swiftlet soaring past a golden crescent moon inside matching frame
 */
export function LanternQuestMedallion({
    code,
    completed,
    claimed,
}: {
    code: DailyQuestCode;
    completed: boolean;
    claimed: boolean;
}) {
    const id = useSvgKey();
    const wrapCls = `relative h-12 w-12 shrink-0 rounded-full p-0.5 shadow-[0_2px_6px_rgba(68,38,8,0.28)] transition-all duration-300 ${
        claimed
            ? "opacity-65 grayscale-[25%]"
            : completed
              ? "dl-anim-ember bg-gradient-to-br from-[#FEF08A] via-[#F59E0B] to-[#92400E]"
              : "bg-gradient-to-br from-[#F3D283] via-[#C68B2E] to-[#784610]"
    }`;

    if (code === "LOGIN") {
        return (
            <div className={wrapCls} aria-hidden="true">
                <img
                    src={LANTERN_ASSETS.questTea}
                    alt=""
                    draggable={false}
                    className="h-full w-full rounded-full bg-[#FDF7EA] object-cover"
                />
            </div>
        );
    }

    if (code === "DISCOVER") {
        return (
            <div className={wrapCls} aria-hidden="true">
                <svg viewBox="0 0 64 64" className="h-full w-full rounded-full" fill="none">
                    <defs>
                        <radialGradient id={`${id}-bg`} cx="50%" cy="46%" r="54%">
                            <stop offset="0%" stopColor="#FFFDF7" />
                            <stop offset="100%" stopColor="#F4E5C3" />
                        </radialGradient>
                        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#FDE68A" />
                            <stop offset="0.5" stopColor="#D9931E" />
                            <stop offset="1" stopColor="#92400E" />
                        </linearGradient>
                    </defs>
                    <circle cx="32" cy="32" r="31" fill={`url(#${id}-bg)`} />
                    <circle cx="32" cy="32" r="28" stroke={`url(#${id}-gold)`} strokeWidth="2.4" />
                    <circle cx="32" cy="32" r="23.5" stroke="#C88B2B" strokeWidth="1.2" strokeDasharray="4 3" />
                    <path d="M32 3.5L35 8.5H29L32 3.5Z" fill="#D9931E" />
                    <path d="M32 60.5L35 55.5H29L32 60.5Z" fill="#D9931E" />
                    <path d="M32 50V22" stroke="#15803D" strokeWidth="6.5" strokeLinecap="round" />
                    <path d="M23 38V29C23 27.5 24.5 26.5 28 26.5" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
                    <path d="M41 35V26.5C41 25 39.5 24.5 36 24.5" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
                    <path d="M32 47V24" stroke="#4ADE80" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
                    <g>
                        <ellipse cx="22" cy="25" rx="4.8" ry="5.5" fill="#E11D48" stroke="#881337" strokeWidth="1.2" />
                        <path d="M19 22L22 18.5L25 22" stroke="#22C55E" strokeWidth="1.6" strokeLinecap="round" />
                        <ellipse cx="42.5" cy="22.5" rx="4.6" ry="5.2" fill="#F43F5E" stroke="#881337" strokeWidth="1.2" />
                        <path d="M40 19.5L42.5 16.5L45 19.5" stroke="#22C55E" strokeWidth="1.6" strokeLinecap="round" />
                        <ellipse cx="32" cy="18.5" rx="4.2" ry="4.8" fill="#EC4899" stroke="#881337" strokeWidth="1.2" />
                    </g>
                    <circle cx="17.5" cy="18" r="2.1" fill="#FDE047" className="dl-anim-twinkle" />
                    <circle cx="47.5" cy="31" r="1.8" fill="#FBBF24" className="dl-anim-twinkle" style={{ animationDelay: "0.9s" }} />
                </svg>
            </div>
        );
    }

    return (
        <div className={wrapCls} aria-hidden="true">
            <svg viewBox="0 0 64 64" className="h-full w-full rounded-full" fill="none">
                <defs>
                    <radialGradient id={`${id}-sky`} cx="60%" cy="35%" r="58%">
                        <stop offset="0%" stopColor="#FEF3C7" />
                        <stop offset="55%" stopColor="#F5E6C8" />
                        <stop offset="100%" stopColor="#E4CFA3" />
                    </radialGradient>
                    <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FDE68A" />
                        <stop offset="0.5" stopColor="#D9931E" />
                        <stop offset="1" stopColor="#92400E" />
                    </linearGradient>
                </defs>
                <circle cx="32" cy="32" r="31" fill={`url(#${id}-sky)`} />
                <circle cx="32" cy="32" r="28" stroke={`url(#${id}-ring)`} strokeWidth="2.4" />
                <circle cx="32" cy="32" r="23.5" stroke="#C88B2B" strokeWidth="1.2" strokeDasharray="4 3" />
                <path d="M32 3.5L35 8.5H29L32 3.5Z" fill="#D9931E" />
                <path d="M32 60.5L35 55.5H29L32 60.5Z" fill="#D9931E" />
                <circle cx="40" cy="23" r="9.5" fill="#FBBF24" opacity="0.88" />
                <circle cx="43.5" cy="20.5" r="7.5" fill="#F8EACC" />
                <path d="M13 43C16 40 20 40 23 42C26 39 32 39.5 34 43H13Z" fill="#D9A441" opacity="0.45" />
                <g className="dl-anim-wing">
                    <path
                        d="M14 35C20 30.5 26 28 31 29.5C35.5 22.5 41.5 17 48.5 16.5C44 23.5 39.5 29.5 35 33.5C38 36.5 41.5 41 44.5 45.5C37.5 42.5 33 39.5 28.5 36.5C22.5 38 18 37.5 14 35Z"
                        fill="#1E254D"
                        stroke="#0F172A"
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                    />
                    <path d="M29 29.5C25 22.5 21.5 18 16 16.5C19 22 22 26.5 26.5 30.2" fill="#313B72" />
                    <circle cx="37.2" cy="24.5" r="1.4" fill="#FEF08A" />
                </g>
                <circle cx="19" cy="24" r="1.6" fill="#F59E0B" className="dl-anim-twinkle" />
            </svg>
        </div>
    );
}

/** AI-generated Vietnamese crimson-and-gold lacquer chest with living glow & open celebration state. */
export function LacquerChestDisplay({
    open = false,
    claimable = false,
    className = "h-14 w-14",
}: {
    open?: boolean;
    claimable?: boolean;
    className?: string;
}) {
    return (
        <div
            className={`relative shrink-0 overflow-hidden rounded-xl border-2 border-[#e4b04a] bg-[#161b38] shadow-[0_4px_12px_rgba(0,0,0,0.45)] ${
                claimable && !open ? "dl-anim-chest-ready dl-anim-ember" : ""
            } ${open ? "ring-2 ring-amber-300/85" : ""} ${className}`}
            aria-hidden="true"
        >
            <img
                src={LANTERN_ASSETS.chest}
                alt=""
                draggable={false}
                className={`h-full w-full object-cover transition-all duration-300 ${open ? "brightness-115 saturate-125" : ""}`}
            />
            {open && (
                <>
                    <span
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                "radial-gradient(circle at 50% 42%, rgba(254, 240, 138, 0.58) 0%, rgba(251, 191, 36, 0.16) 52%, transparent 78%)",
                        }}
                    />
                    <span className="dl-anim-twinkle pointer-events-none absolute left-2 top-1.5 text-xs text-amber-200">✦</span>
                    <span
                        className="dl-anim-twinkle pointer-events-none absolute right-2 top-2 text-[10px] text-yellow-200"
                        style={{ animationDelay: "0.7s" }}
                    >
                        ✦
                    </span>
                </>
            )}
        </div>
    );
}

const SPARK_VECTORS = [
    { dx: -44, dy: -36, rot: -140, glyph: "✦", color: "#FDE047", dur: 760 },
    { dx: 46, dy: -34, rot: 150, glyph: "✦", color: "#FBBF24", dur: 820 },
    { dx: -26, dy: -52, rot: -90, glyph: "•", color: "#FEF08A", dur: 700 },
    { dx: 28, dy: -54, rot: 110, glyph: "•", color: "#F59E0B", dur: 740 },
    { dx: -52, dy: -6, rot: -180, glyph: "◈", color: "#6EE7B7", dur: 880 },
    { dx: 54, dy: -8, rot: 170, glyph: "✦", color: "#FDE68A", dur: 850 },
    { dx: -16, dy: 28, rot: -120, glyph: "•", color: "#FBBF24", dur: 690 },
    { dx: 18, dy: 30, rot: 120, glyph: "✦", color: "#FEF3C7", dur: 780 },
    { dx: 0, dy: -60, rot: 45, glyph: "✦", color: "#FFFBEB", dur: 900 },
    { dx: -36, dy: 18, rot: -160, glyph: "•", color: "#34D399", dur: 810 },
];

/** Golden firefly & emerald-jade burst triggered on interactive taps and reward claims. */
export function LanternFireflyBurst({ burstKey }: { burstKey: number }) {
    if (burstKey <= 0) return null;
    return (
        <span key={burstKey} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-30">
            {SPARK_VECTORS.map((p, idx) => (
                <span
                    key={idx}
                    className="dl-spark-particle text-xs font-black"
                    style={
                        {
                            color: p.color,
                            "--dl-dx": `${p.dx}px`,
                            "--dl-dy": `${p.dy}px`,
                            "--dl-rot": `${p.rot}deg`,
                            "--dl-dur": `${p.dur}ms`,
                        } as CSSProperties
                    }
                >
                    {p.glyph}
                </span>
            ))}
        </span>
    );
}
