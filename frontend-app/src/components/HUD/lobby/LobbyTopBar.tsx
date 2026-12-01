import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { GameEvent } from "../../../services/eventApi";
import type { BadgeCode, FrameCode, HatCode } from "../../../services/shopApi";
import { useGamePrefs } from "../../../utils/gamePrefs";
import { playSfx, playUiSound } from "../../../utils/uiSound";
import AvatarFrame from "../../shop/AvatarFrame";
import BadgePlate from "../../shop/BadgePlate";
import TitleBadge from "../../titles/TitleBadge";
import type { TitleDef } from "../../titles/titleCatalog";
import { LanternFireflyBurst } from "../daily/LanternDailyArt";
import { LobbyThemeButton } from "../../theme/ThemeSelector";
import {
    BrassLevelCoin,
    GoldPawCoinSvg,
    HangingMicroLantern,
    LanternCanopyRailFrame,
    NavLanternIcon,
    OrbitingBrandCrest,
    type LobbyNavIconKind,
} from "./LobbyTopBarArt";
import "./lobbyTopBar.css";

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Small count bubble on a lobby activity tab ("9+" past nine). */
function DueBadge({ count, label }: { count: number; label: string }) {
    if (count <= 0) return null;
    return (
        <span
            aria-label={label}
            className="absolute -right-1.5 -top-1.5 z-20 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#e11d48] px-1 text-[11px] font-black leading-none text-white ring-2 ring-[#fef3c7]"
        >
            {count > 9 ? "9+" : count}
        </span>
    );
}

export interface LobbyTopBarProps {
    username?: string;
    avatarSrc: string;
    onAvatarClick?: () => void;
    coins?: number;
    onOpenShop?: () => void;
    avatarFrame?: FrameCode | null;
    avatarHat?: HatCode | null;
    wornBadge?: BadgeCode | null;
    level?: number;
    title?: TitleDef;
    onOpenTitles?: () => void;
    onOpenReview?: () => void;
    onOpenQuiz?: () => void;
    onOpenLearn?: () => void;
    placesDue: number;
    thingsDue: number;
    unreadNews: number;
    onOpenNews: () => void;
    event: GameEvent | null;
    eventReady: number;
    onOpenEvent: () => void;
}

/**
 * Lantern Pavilion Canopy Bar ("Dải Đèn Lồng Đêm Hội") — Redesigned Lobby Top Bar.
 * Harmonizes with the physical Lantern Sky Almanac DailyPanel, EarthLab & PlayerHud:
 *   - Collapses coming-soon modes (Multiplayer, Party, Community) into a textured dropdown under
 *     the active "Singleplayer" gold pill, reclaiming ~35% of the bar width
 *   - Gives full breathing room to the player's username, level brass coin, title & Paw Coins
 *   - Adds custom SVG iconography, orbiting brand crest with firefly burst, and swaying micro-lanterns
 */
export default function LobbyTopBar({
    username,
    avatarSrc,
    onAvatarClick,
    coins,
    onOpenShop,
    avatarFrame,
    avatarHat,
    wornBadge,
    level,
    title,
    onOpenTitles,
    onOpenReview,
    onOpenQuiz,
    onOpenLearn,
    placesDue,
    thingsDue,
    unreadNews,
    onOpenNews,
    event,
    eventReady,
    onOpenEvent,
}: LobbyTopBarProps) {
    const { t } = useTranslation("game");
    const { t: tTitles } = useTranslation("titles");
    const { t: tAvatar } = useTranslation("avatar");
    const { t: tShop } = useTranslation("shop");
    const { t: tEvent } = useTranslation("event");
    const { t: tNews } = useTranslation("news");
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    const [modeMenuOpen, setModeMenuOpen] = useState(false);
    const [brandBurstKey, setBrandBurstKey] = useState(0);
    const [hoveredTab, setHoveredTab] = useState<string | null>(null);
    const modeRef = useRef<HTMLDivElement>(null);

    // Close Play-Mode dropdown on outside click or Escape
    useEffect(() => {
        if (!modeMenuOpen) return;
        const onPointerDown = (e: PointerEvent) => {
            if (modeRef.current && !modeRef.current.contains(e.target as Node)) {
                setModeMenuOpen(false);
            }
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setModeMenuOpen(false);
        };
        window.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [modeMenuOpen]);

    const activityTabs: {
        key: LobbyNavIconKind;
        onClick?: () => void;
        tour?: string;
        due?: number;
    }[] = [
        ...(onOpenReview ? [{ key: "review" as const, onClick: onOpenReview, tour: "review", due: placesDue }] : []),
        ...(onOpenQuiz ? [{ key: "quiz" as const, onClick: onOpenQuiz, due: thingsDue }] : []),
        ...(onOpenLearn ? [{ key: "learn" as const, onClick: onOpenLearn }] : []),
        ...(onOpenShop ? [{ key: "shop" as const, onClick: onOpenShop }] : []),
    ];

    const comingSoonModes: LobbyNavIconKind[] = ["multi", "party", "community"];

    function handleBrandTap() {
        playSfx("pop", 0.34);
        setBrandBurstKey((k) => k + 1);
    }

    return (
        <header
            className={`ltb-root ltb-bar pointer-events-auto relative z-30 mx-2 mt-2 flex min-h-[60px] items-center justify-between gap-2 sm:mx-4 sm:gap-3 ${
                motion ? "ltb-motion" : ""
            }`}
        >
            {/* Enchanted Pagoda-Eave & Silk Canopy Frame + Dangling Swaying Eave Lanterns */}
            <LanternCanopyRailFrame />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-4 left-3 z-20 hidden sm:block">
                <HangingMicroLantern />
            </span>
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 right-3 z-20 hidden sm:block"
                style={{ animationDelay: "1.1s" }}
            >
                <HangingMicroLantern />
            </span>

            {/* ── LEFT: Interactive Orbiting Paw Brand Crest + Play-Mode Switcher ── */}
            <div className="relative z-10 flex items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={handleBrandTap}
                    aria-label={t("lobby.brandTapHint")}
                    title={t("lobby.brandTapHint")}
                    className="relative flex items-center gap-2 rounded-xl pr-1 text-left transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                    <LanternFireflyBurst burstKey={brandBurstKey} />
                    <OrbitingBrandCrest burstKey={brandBurstKey} />
                    <span className="hidden leading-tight md:block">
                        <span className="block font-display text-sm font-black tracking-wide text-[#fffbeb] drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
                            PAWS &amp; PATH
                        </span>
                        <span className="block text-[11px] font-bold text-[#fde68a]/85">{t("lobby.brandTagline")}</span>
                    </span>
                </button>

                {/* Collapsible Play Mode Dropdown (frees ~35% bar width by folding coming-soon modes) */}
                <div ref={modeRef} className="relative hidden sm:block">
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={modeMenuOpen}
                        aria-label={t("lobby.nav.modesAria")}
                        data-track="lobby.nav.single"
                        onClick={() => {
                            playUiSound("tap", 0.3);
                            setModeMenuOpen((v) => !v);
                        }}
                        className="ltb-mode-pill inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                    >
                        <NavLanternIcon kind="single" size={18} />
                        <span className="whitespace-nowrap">{t("lobby.nav.single")}</span>
                        <span
                            aria-hidden="true"
                            className={`text-[10px] transition-transform duration-200 ${modeMenuOpen ? "rotate-180" : ""}`}
                        >
                            ▾
                        </span>
                    </button>

                    {modeMenuOpen && (
                        <div
                            role="menu"
                            aria-label={t("lobby.nav.label")}
                            className="ltb-dropdown ltb-dropdown-in absolute left-0 top-full z-50 mt-2.5 w-56 rounded-2xl p-2 text-amber-50"
                        >
                            {/* Active Singleplayer Mode */}
                            <button
                                type="button"
                                role="menuitemradio"
                                aria-checked="true"
                                onClick={() => {
                                    playUiSound("click", 0.28);
                                    setModeMenuOpen(false);
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-400/20 px-2.5 py-2 text-left text-xs font-black text-[#fffbeb]"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <NavLanternIcon kind="single" size={18} />
                                    {t("lobby.nav.single")}
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                            </button>

                            <div className="my-1.5 border-t border-amber-300/20" />

                            {/* Coming Soon Modes folded neatly here */}
                            <div className="space-y-1">
                                {comingSoonModes.map((mode) => (
                                    <div
                                        key={mode}
                                        role="menuitem"
                                        aria-disabled="true"
                                        data-track={`lobby.nav.${mode}`}
                                        className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-indigo-200/70"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <NavLanternIcon kind={mode} size={17} />
                                            {t(`lobby.nav.${mode}`)}
                                        </span>
                                        <span className="rounded-md border border-indigo-400/30 bg-indigo-950/90 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200">
                                            {t("lobby.nav.comingSoon")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── CENTER: Recessed Indigo Instrument Bay with Custom SVG Activity Tabs ── */}
            {activityTabs.length > 0 && (
                <nav
                    aria-label={t("lobby.nav.label")}
                    className="ltb-bay relative z-10 hidden items-center gap-1 rounded-2xl p-1 lg:flex"
                >
                    {activityTabs.map((item) => {
                        const isHovered = hoveredTab === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                    playUiSound("click", 0.35);
                                    item.onClick?.();
                                }}
                                onMouseEnter={() => setHoveredTab(item.key)}
                                onMouseLeave={() => setHoveredTab((cur) => (cur === item.key ? null : cur))}
                                onFocus={() => setHoveredTab(item.key)}
                                onBlur={() => setHoveredTab((cur) => (cur === item.key ? null : cur))}
                                data-tour={item.tour}
                                data-track={`lobby.nav.${item.key}`}
                                className="ltb-nav-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                <NavLanternIcon kind={item.key} size={18} />
                                <span>{t(`lobby.nav.${item.key}`)}</span>
                                {item.due !== undefined && item.due > 0 && (
                                    <DueBadge
                                        count={item.due}
                                        label={t("lobby.reviewNudge.badge", { count: item.due })}
                                    />
                                )}
                                {/* Hanging glowing micro-lantern swings below hovered/focused tab */}
                                {isHovered && (
                                    <span className="pointer-events-none absolute -bottom-4 left-1/2 z-30 -translate-x-1/2">
                                        <HangingMicroLantern />
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            )}

            {/* ── RIGHT: Theme Picker + What's New Scroll Lantern + Title + Spacious Explorer Profile ── */}
            <div className="relative z-10 flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                <LobbyThemeButton />

                {/* What's New Crimson-Gold Scroll Button */}
                <button
                    type="button"
                    onClick={onOpenNews}
                    data-tour="news"
                    data-track="lobby.news"
                    aria-label={unreadNews > 0 ? tNews("openAria", { count: unreadNews }) : tNews("open")}
                    className="ltb-news-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-extrabold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 sm:px-3"
                >
                    <span className={unreadNews > 0 ? "ltb-sway inline-flex" : "inline-flex"}>
                        <NavLanternIcon kind="news" size={18} />
                    </span>
                    <span className="hidden md:inline">{tNews("open")}</span>
                    {unreadNews > 0 && (
                        <span
                            aria-hidden="true"
                            className="ltb-twinkle absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#fb7185] ring-2 ring-[#fef3c7]"
                        />
                    )}
                </button>

                {/* Mobile Event Shortcut */}
                {event && (
                    <button
                        type="button"
                        onClick={onOpenEvent}
                        data-track="lobby.event"
                        aria-label={`${tEvent(`${event.code}.title`)} · ${tEvent("cardOpen")}`}
                        className="ltb-news-btn relative inline-flex min-h-[38px] items-center justify-center rounded-xl px-2.5 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 md:hidden"
                    >
                        <NavLanternIcon kind="event" size={18} />
                        {eventReady > 0 && (
                            <span
                                aria-hidden="true"
                                className="ltb-twinkle absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#34d399] ring-2 ring-[#fef3c7]"
                            />
                        )}
                    </button>
                )}

                {/* Equipped Title Ribbon / Worn Badge Plate */}
                {title && onOpenTitles && (
                    <button
                        type="button"
                        onClick={() => {
                            playUiSound("click", 0.3);
                            onOpenTitles();
                        }}
                        data-track="lobby.titles"
                        aria-label={`${wornBadge ? tShop(`items.${wornBadge}.name`) : tTitles(`names.${title.id}`)} · ${tTitles("change")}`}
                        className="hidden shrink-0 rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:inline-flex"
                    >
                        {wornBadge ? <BadgePlate code={wornBadge} height={42} /> : <TitleBadge title={title} size="sm" />}
                    </button>
                )}

                {/* Spacious Lacquer & Brass Explorer Profile Capsule (full readable username!) */}
                <div
                    aria-label={t("lobby.profile")}
                    className="ltb-profile flex min-w-0 items-center gap-2 rounded-2xl py-1 pl-1.5 pr-2"
                >
                    <AvatarFrame frame={avatarFrame} hat={avatarHat} size={32} thickness={3} radius={8}>
                        {onAvatarClick ? (
                            <button
                                type="button"
                                onClick={() => {
                                    playUiSound("click", 0.3);
                                    onAvatarClick();
                                }}
                                data-track="lobby.avatar"
                                aria-label={tAvatar("change")}
                                title={tAvatar("change")}
                                className="block rounded-md transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                            >
                                <img src={avatarSrc} alt="" className="h-8 w-8 rounded-md bg-[#2b2f45] object-cover" />
                            </button>
                        ) : (
                            <img src={avatarSrc} alt="" className="block h-8 w-8 rounded-md bg-[#2b2f45] object-cover" />
                        )}
                    </AvatarFrame>

                    <span className="hidden max-w-[160px] truncate text-sm font-extrabold text-[#fffbeb] sm:inline">
                        {username || t("lobby.guest")}
                    </span>

                    <BrassLevelCoin level={level || 1} />

                    {coins !== undefined && (
                        <button
                            type="button"
                            onClick={() => {
                                playUiSound("click", 0.35);
                                onOpenShop?.();
                            }}
                            data-tour="coins"
                            data-track="lobby.coins"
                            aria-label={tShop("hud", { count: coins })}
                            title={tShop("hud", { count: coins })}
                            className="ltb-coins-btn inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-black tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                        >
                            <GoldPawCoinSvg size={17} />
                            <span>{coins.toLocaleString()}</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
