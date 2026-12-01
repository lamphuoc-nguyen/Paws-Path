import { useId } from "react";
import { useTranslation } from "react-i18next";

import { useGamePrefs } from "../../../utils/gamePrefs";
import { playUiSound } from "../../../utils/uiSound";
import "./lobbyWidgets.css";

function useSvgKey(): string {
    return "gp" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Woven cream-linen `<feTurbulence>` paper grain + sweeping diagonal gold-foil sheen.
 * Layered inside the rounded gold-trimmed ticket so header, body, and tear-off notches
 * align accurately at every viewport height (desktop, short laptop, and mobile).
 */
function LinenPaperOverlay() {
    const id = useSvgKey();
    return (
        <svg className="gp-bg-svg" viewBox="0 0 320 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <filter id={`${id}linen`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" stitchTiles="stitch" />
                    <feColorMatrix values="0 0 0 0 .48 0 0 0 0 .35 0 0 0 0 .14 0 0 0 .11 0" />
                </filter>
            </defs>
            <rect width="320" height="360" filter={`url(#${id}linen)`} />
            <rect className="gp-foil-shine" x="-110" y="0" width="48" height="380" fill="#fffbeb" opacity=".28" />
        </svg>
    );
}

/** Subtle Art-Deco golden sunray filigree inside the emerald velvet header crown. */
function VelvetSunrays() {
    return (
        <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 320 84"
            preserveAspectRatio="xMaxYMid slice"
            aria-hidden="true"
        >
            <g stroke="#fde68a" strokeOpacity=".2" strokeWidth="1.2">
                <line x1="278" y1="42" x2="200" y2="0" />
                <line x1="278" y1="42" x2="232" y2="0" />
                <line x1="278" y1="42" x2="262" y2="0" />
                <line x1="278" y1="42" x2="294" y2="0" />
                <line x1="278" y1="42" x2="320" y2="12" />
                <line x1="278" y1="42" x2="320" y2="42" />
                <line x1="278" y1="42" x2="320" y2="72" />
                <line x1="278" y1="42" x2="236" y2="84" />
            </g>
        </svg>
    );
}

/** Spinning Gold-Foil Scalloped VIP Star Seal in the velvet header. */
function FoilStarSeal() {
    return (
        <svg width="38" height="38" viewBox="0 0 44 44" className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]" aria-hidden="true">
            <g className="gp-seal-rays">
                <circle cx="22" cy="22" r="19" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="3 3" opacity=".8" />
                <polygon
                    points="22,2 25.5,7 31.5,5.5 32.5,11.5 38.5,13 36.5,19 41,23.5 36.5,28 38.5,34 32.5,35.5 31.5,41.5 25.5,40 22,44 18.5,40 12.5,41.5 11.5,35.5 5.5,34 7.5,28 3,23.5 7.5,19 5.5,13 11.5,11.5 12.5,5.5 18.5,7"
                    fill="#f59e0b"
                    stroke="#fef08a"
                    strokeWidth="1.1"
                />
            </g>
            <circle cx="22" cy="22" r="12.5" fill="#fef08a" stroke="#92400e" strokeWidth="1.4" />
            <path
                d="M22 13.5 L24.4 18.6 L30 19.3 L25.8 23.2 L26.9 28.7 L22 26 L17.1 28.7 L18.2 23.2 L14 19.3 L19.6 18.6 Z"
                fill="#b45309"
            />
        </svg>
    );
}

/** 3 bespoke animated perk medallions (replaces 3 identical green checkmarks!). */
function PerkMedallion({ index }: { index: number }) {
    if (index === 0) {
        // Ad-free soaring golden wing-star
        return (
            <svg width="28" height="28" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
                <circle cx="16" cy="16" r="14.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
                <path d="M16 6.5 L18.6 12.2 L24.8 13 L20.2 17.3 L21.4 23.4 L16 20.4 L10.6 23.4 L11.8 17.3 L7.2 13 L13.4 12.2 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.1" strokeLinejoin="round" />
                <circle cx="16" cy="15.5" r="2.2" fill="#fffbeb" className="gp-glint" />
            </svg>
        );
    }
    if (index === 1) {
        // Regional flora & fluttering emerald butterfly
        return (
            <svg width="28" height="28" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
                <circle cx="16" cy="16" r="14.5" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" />
                <path d="M16 24 C10 21 7 15 10 9 C15 10 18 14 16 24 Z" fill="#10b981" stroke="#065f46" strokeWidth="1.1" />
                <path d="M16 24 C22 21 25 15 22 9 C17 10 14 14 16 24 Z" fill="#34d399" stroke="#065f46" strokeWidth="1.1" />
                <circle cx="21" cy="12" r="2.4" fill="#fbbf24" className="gp-glint" style={{ animationDelay: "0.8s" }} />
            </svg>
        );
    }
    // Industrial minerals — faceted amethyst & emerald crystal gem
    return (
        <svg width="28" height="28" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
            <circle cx="16" cy="16" r="14.5" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.6" />
            <polygon points="16,6 23,13 19.5,24.5 12.5,24.5 9,13" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="1.2" strokeLinejoin="round" />
            <polygon points="16,6 19.5,13 16,24.5 12.5,13" fill="#c4b5fd" opacity=".75" />
            <path d="M22 9 L23 11 L25 12 L23 13 L22 15 L21 13 L19 12 L21 11 Z" fill="#fde047" className="gp-glint" style={{ animationDelay: "1.4s" }} />
        </svg>
    );
}

/**
 * "Vé Vàng Khoang Hạng Nhất" — Golden Explorer's Velvet-and-Foil Pass promo widget.
 */
export default function GoldenExplorerPass() {
    const { t } = useTranslation("game");
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();
    const promo = t("lobby.promo", { returnObjects: true }) as string[];

    return (
        <aside
            aria-label={t("lobby.promoTitle")}
            className={`gp-ticket w-full ${motion ? "gp-motion" : ""}`}
        >
            <div className="gp-ticket-card relative overflow-hidden rounded-2xl">
                <LinenPaperOverlay />

                <div className="relative z-10 flex flex-col">
                    {/* ── Emerald Velvet Header Crown ── */}
                    <div className="gp-velvet-crown relative flex items-center justify-between gap-2 overflow-hidden px-4 pb-3 pt-3.5">
                        <VelvetSunrays />
                        <div className="relative z-10 min-w-0">
                            <span className="inline-block rounded-full border border-[#fde68a]/50 bg-[#042f24]/80 px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#fde68a]">
                                ✦ {t("lobby.promoBadge")}
                            </span>
                            <h3 className="mt-1 font-display text-base font-black uppercase leading-tight tracking-wide text-[#fffbeb] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                                {t("lobby.promoTitle")}
                            </h3>
                        </div>
                        <div className="relative z-10">
                            <FoilStarSeal />
                        </div>
                    </div>

                    {/* ── Cream Linen Body: Optional Polaroid Preview + 3 Custom Perk Emblems ── */}
                    <div className="flex flex-col gap-3 px-4 pb-3 pt-3 max-md:hidden">
                        {/* Tilted vintage Polaroid showcase on tall screens */}
                        <div className="relative mx-auto hidden h-32 w-full -rotate-1 overflow-hidden rounded-lg border-4 border-white bg-[#1e293b] shadow-md lg:block [@media(max-height:760px)]:hidden">
                            <img src="/images/lobby/lobby1.gif" alt="" className="h-full w-full object-cover" />
                        </div>

                        <ul className="flex flex-col gap-2 text-sm font-bold text-[#2b1f10]">
                            {promo.map((line, idx) => (
                                <li key={line} className="flex items-center gap-2.5 leading-snug">
                                    <PerkMedallion index={idx} />
                                    <span>{line}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ── Perforated Ticket-Stub Tear Line with Semicircular Notches ── */}
                    <div className="gp-tear-line relative flex items-center px-4" aria-hidden="true">
                        <span className="gp-notch gp-notch-left" />
                        <span className="w-full border-t-2 border-dashed border-[#b58747]/70" />
                        <span className="gp-notch gp-notch-right" />
                    </div>

                    {/* ── Perforated Ticket-Stub CTA ── */}
                    <div className="px-4 pb-3.5 pt-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                playUiSound("click", 0.35);
                                window.location.href = "/#pricing";
                            }}
                            data-track="lobby.view_plans"
                            className="gp-cta-btn group flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-black uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                        >
                            <span>{t("lobby.viewPlans")}</span>
                            <span
                                aria-hidden="true"
                                className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                            >
                                →
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
