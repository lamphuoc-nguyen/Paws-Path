import { ChevronRight } from "lucide-react";

import { useGamePrefs } from "../../../utils/gamePrefs";
import { playSfx } from "../../../utils/uiSound";
import "./lobbyWidgets.css";

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Handcrafted Animated SVG Emblem for the Lobby Review Nudge:
 *   - `things`: Enchanted floating open storybook tome with rising golden wisdom sparks
 *   - `places`: Bobbing crimson-and-brass map push-pin over a miniature compass globe
 */
function ReviewEmblemSvg({ kind }: { kind: "places" | "things" }) {
    return (
        <svg width="36" height="36" viewBox="0 0 40 40" className="block shrink-0" aria-hidden="true">
            {kind === "things" ? (
                <g>
                    {/* Rising golden wisdom sparks */}
                    <circle cx="14" cy="8" r="1.7" fill="#f59e0b" className="rn-spark" />
                    <circle cx="26" cy="7" r="1.5" fill="#fbbf24" className="rn-spark" style={{ animationDelay: "0.7s" }} />
                    <polygon
                        points="20,3.5 21.2,6.6 24.4,7 21.9,9.1 22.6,12.2 20,10.5 17.4,12.2 18.1,9.1 15.6,7 18.8,6.6"
                        fill="#facc15"
                        stroke="#92400e"
                        strokeWidth="0.7"
                        className="rn-spark"
                        style={{ animationDelay: "0.35s" }}
                    />
                    {/* Floating Leather-Bound Open Storybook */}
                    <g className="rn-float">
                        {/* Outer Sapphire & Gold Hardcover */}
                        <path
                            d="M5 17 C10 14.5 16 14.5 20 17.5 C24 14.5 30 14.5 35 17 V32 C30 29.5 24 29.5 20 32.5 C16 29.5 10 29.5 5 32 Z"
                            fill="#0369a1"
                            stroke="#082f49"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                        />
                        {/* Warm Ivory Pages */}
                        <path
                            d="M7.5 16 C11.5 14 16.5 14 20 17 C23.5 14 28.5 14 32.5 16 V29.5 C28.5 27.5 23.5 27.5 20 30 C16.5 27.5 11.5 27.5 7.5 29.5 Z"
                            fill="#fffdf5"
                            stroke="#b4802a"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                        />
                        {/* Spine & Page Lines */}
                        <line x1="20" y1="17" x2="20" y2="30" stroke="#b4802a" strokeWidth="1.3" />
                        <line x1="10.5" y1="19.5" x2="17" y2="20.5" stroke="#cfa766" strokeWidth="1.3" strokeLinecap="round" />
                        <line x1="10.5" y1="23.5" x2="17" y2="24.5" stroke="#cfa766" strokeWidth="1.3" strokeLinecap="round" />
                        <line x1="23" y1="20.5" x2="29.5" y2="19.5" stroke="#cfa766" strokeWidth="1.3" strokeLinecap="round" />
                        <line x1="23" y1="24.5" x2="29.5" y2="23.5" stroke="#cfa766" strokeWidth="1.3" strokeLinecap="round" />
                        {/* Crimson Ribbon Bookmark */}
                        <polygon points="24,28.5 24,36 26,34 28,36 28,28.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.9" />
                    </g>
                </g>
            ) : (
                <g>
                    {/* Miniature Compass Globe */}
                    <circle cx="20" cy="24" r="12.5" fill="#0284c7" stroke="#78350f" strokeWidth="1.8" />
                    <path d="M11 21 Q16 16 21 19 Q18 26 13 27 Z" fill="#4ade80" />
                    <path d="M22 26 Q26 24 29 28 Q26 32 22 31 Z" fill="#22c55e" />
                    <ellipse cx="20" cy="24" rx="5.5" ry="12.5" fill="none" stroke="#bae6fd" strokeWidth="1" opacity=".65" />
                    {/* Bobbing Crimson & Gold Push-Pin */}
                    <g className="rn-float">
                        <path
                            d="M20 22 C20 22 13 14.8 13 10.2 A7 7 0 1 1 27 10.2 C27 14.8 20 22 20 22 Z"
                            fill="#ef4444"
                            stroke="#fef08a"
                            strokeWidth="1.8"
                        />
                        <circle cx="20" cy="10.2" r="2.8" fill="#fffbeb" />
                    </g>
                </g>
            )}
        </svg>
    );
}

/**
 * Handcrafted Cartographer's Parchment Review Dispatch Scroll (`ReviewNudgeBanner`):
 * Replaces the plain white box with a brass-rimmed storybook ribbon, pulsing wax count badge,
 * animated floating storybook / map-pin emblem, and tactile emerald play chevron.
 */
export default function ReviewNudgeBanner({
    kind,
    count,
    text,
    onClick,
}: {
    kind: "places" | "things";
    count: number;
    text: string;
    onClick?: () => void;
}) {
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    return (
        <button
            type="button"
            onClick={() => {
                playSfx("pop", 0.35);
                onClick?.();
            }}
            data-track="lobby.review_nudge"
            className={`rn-banner pointer-events-auto group max-md:hidden ${motion ? "gp-motion lesson-motion" : ""}`}
        >
            {/* Subtle Diagonal Gold Sheen Sweep */}
            <span aria-hidden="true" className="rn-sheen" />

            {/* Left Illuminated Emblem Medallion + Pulsing Wax Count Badge */}
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#b4802a] bg-gradient-to-b from-[#fffef8] to-[#f4e2bc] shadow-inner">
                <ReviewEmblemSvg kind={kind} />
                <span
                    aria-hidden="true"
                    className="rn-wax-count absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#fef08a] bg-gradient-to-b from-[#ef4444] to-[#b91c1c] px-1 font-display text-[11px] font-black leading-none text-white shadow"
                >
                    {count}
                </span>
            </span>

            {/* Crisp Readable Nudge Text */}
            <span className="relative z-[1] min-w-0 flex-1 text-left font-display text-sm font-extrabold leading-snug text-[#2c1706]">
                {text}
            </span>

            {/* Tactile Emerald-Brass Go Pill */}
            <span
                aria-hidden="true"
                className="relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#052e16] bg-gradient-to-b from-[#4ade80] via-[#22c55e] to-[#15803d] text-[#052e16] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_0_#052e16] transition-transform duration-150 group-hover:translate-x-0.5"
            >
                <ChevronRight size={17} strokeWidth={3} />
            </span>
        </button>
    );
}
