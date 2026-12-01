import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import type { DailyDay, DailyQuest, DailyQuestCode, DailyState } from "../../../services/dailyApi";
import { useGamePrefs } from "../../../utils/gamePrefs";
import { playSfx, playUiSound } from "../../../utils/uiSound";
import ChestIcon from "./ChestIcon";
import { DayTile, useGiftLabel } from "./DailyLoginModal";
import StreakShields from "./StreakShields";
import { formatCountdown } from "./dailyAssets";
import {
    CelestialLanternHero,
    LanternAlmanacFrame,
    LanternFireflyBurst,
    LanternQuestMedallion,
    LanternRewardIcon,
    LanternXpGemSvg,
    LotusCheckSeal,
    MiniLanternRider,
    SpiritFlameSvg,
} from "./LanternDailyArt";
import "./dailyLantern.css";

type ClaimKey = "LOGIN_DAY" | DailyQuestCode | "BONUS";

type Props = {
    state: DailyState | null;
    loading: boolean;
    error: boolean;
    claiming: ClaimKey | null;
    onRetry: () => void;
    onOpenLogin: () => void;
    onClaimQuest: (code: DailyQuestCode | "BONUS") => void;
    /** Called when the daily timer reaches zero so the parent can fetch the new day. */
    onNewDay: () => void;
    onPlayNow: () => void;
};

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function Countdown({ seconds, onZero }: { seconds: number; onZero: () => void }) {
    const [left, setLeft] = useState(seconds);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLeft(seconds);
    }, [seconds]);

    useEffect(() => {
        const id = window.setInterval(() => {
            setLeft((v) => {
                if (v <= 1) {
                    window.clearInterval(id);
                    onZero();
                    return 0;
                }
                return v - 1;
            });
        }, 1000);
        return () => window.clearInterval(id);
    }, [seconds, onZero]);

    return <span className="font-black tabular-nums text-[#9a3412]">{formatCountdown(left)}</span>;
}

/**
 * Dashed Cartographer's Lantern Route with a tiny glowing sky-lantern rider gliding along
 * the progress path (echoes PlayerHud's animated flight-route XP bar!).
 */
function LanternQuestRoute({
    value,
    max,
    label,
    completed,
}: {
    value: number;
    max: number;
    label: string;
    completed: boolean;
}) {
    const ratio = Math.min(1, Math.max(0, value / Math.max(1, max)));
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={value}
            className="dl-route"
            style={{ "--p": ratio } as CSSProperties}
        >
            <div className="dl-route-line" aria-hidden="true" />
            {ratio > 0 && (
                <div
                    aria-hidden="true"
                    className={`dl-route-done ${completed ? "dl-route-done-complete" : ""}`}
                />
            )}
            <span className="dl-route-dot" style={{ left: 2 }} aria-hidden="true" />
            <span className="dl-route-dot" style={{ right: 2 }} aria-hidden="true" />
            <span className="dl-rider" aria-hidden="true">
                <MiniLanternRider completed={completed} />
            </span>
        </div>
    );
}

/** Washi-taped ruled rice-paper quest slip with gold-filigree medallion & wax check seal. */
function QuestRow({
    quest,
    claiming,
    onClaim,
}: {
    quest: DailyQuest;
    claiming: boolean;
    onClaim: () => void;
}) {
    const { t } = useTranslation("game");
    const [burstKey, setBurstKey] = useState(0);
    const title = t(`daily.quests.${quest.code}.title`, { count: quest.target });
    const ready = quest.completed && !quest.claimed;

    function handleClaim() {
        setBurstKey((k) => k + 1);
        playSfx("reward", 0.5);
        onClaim();
    }

    return (
        <li className={`dl-quest-slip flex items-center gap-2.5 p-2.5 ${ready ? "dl-quest-slip-ready" : ""}`}>
            <span className="dl-tape" aria-hidden="true" />
            <LanternFireflyBurst burstKey={burstKey} />
            <LanternQuestMedallion code={quest.code} completed={quest.completed} claimed={quest.claimed} />

            <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold leading-snug text-[#2c1808]">{title}</p>
                <div className="mt-1 flex items-center gap-2">
                    <LanternQuestRoute
                        value={quest.progress}
                        max={quest.target}
                        label={title}
                        completed={quest.completed}
                    />
                    <span className="w-10 shrink-0 text-right text-xs font-extrabold tabular-nums text-[#66421d]">
                        {t("daily.progress", { current: quest.progress, target: quest.target })}
                    </span>
                </div>
            </div>

            {quest.claimed ? (
                <LotusCheckSeal label={t("daily.claimed")} animate size={38} />
            ) : ready ? (
                <button
                    type="button"
                    disabled={claiming}
                    onClick={handleClaim}
                    data-track="lobby.daily_claim"
                    aria-label={`${title}: ${t("daily.claim", { xp: quest.rewardXp })}`}
                    className="dl-btn-gold dl-anim-ember min-h-[40px] min-w-[68px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
                >
                    {claiming ? "…" : t("daily.collect")}
                </button>
            ) : (
                <span
                    aria-label={t("daily.xp", { xp: quest.rewardXp })}
                    className="inline-flex min-h-[36px] min-w-[64px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#c9912c] bg-[#192045] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#fde68a] shadow-[0_2px_0_#4a2806]"
                >
                    <LanternXpGemSvg size={14} />+{quest.rewardXp}
                </span>
            )}
        </li>
    );
}

/**
 * Handcrafted Physical Lantern Sky Almanac ("Bầu Trời Đèn Lồng"):
 * Matches PlayerHud & EarthLab's tactile storybook craftsmanship with real SVG `<feTurbulence>`
 * wood-lacquer & Giấy Dó paper textures, bolted brass corners, orbiting celestial lantern hero,
 * sculpted bulbous silk lanterns on a catenary cord, washi-taped ruled quest slips with gliding
 * mini-lantern progress riders, and hand-poured crimson wax check seals.
 */
export default function DailyPanel({
    state,
    loading,
    error,
    claiming,
    onRetry,
    onOpenLogin,
    onClaimQuest,
    onNewDay,
    onPlayNow,
}: Props) {
    const { t } = useTranslation("game");
    const giftLabel = useGiftLabel();
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    // Phones: quests fold away behind a toggle so the globe and Play stay in view.
    const [expanded, setExpanded] = useState(false);
    // Playful interactive micro-toys
    const [heroBurstKey, setHeroBurstKey] = useState(0);
    const [flameFlared, setFlameFlared] = useState(false);
    const [peekDay, setPeekDay] = useState<DailyDay | null>(null);
    const [chestBurstKey, setChestBurstKey] = useState(0);

    const questsDone = state ? state.quests.filter((q) => q.completed).length : 0;
    const questsClaimed = state ? state.quests.filter((q) => q.claimed).length : 0;

    const streakText = state
        ? state.login.streak > 0
            ? t("daily.streak", { count: state.login.streak })
            : t("daily.noStreak")
        : "";

    function handleHeroLanternTap() {
        playSfx("pop", 0.36);
        setHeroBurstKey((k) => k + 1);
    }

    function handleFlameTap() {
        playUiSound("tap", 0.28);
        setFlameFlared(true);
        window.setTimeout(() => setFlameFlared(false), 380);
    }

    function handleDaySelect(d: DailyDay) {
        setPeekDay(d);
        if (d.status === "TODAY" && state?.login.canClaim) {
            onOpenLogin();
        }
    }

    function handleClaimBonus() {
        setChestBurstKey((k) => k + 1);
        playSfx("reward", 0.55);
        onClaimQuest("BONUS");
    }

    return (
        <aside
            data-tour="daily"
            aria-label={t("daily.title")}
            className={`dl-root dl-cabinet pointer-events-auto order-first col-span-12 flex flex-col self-center max-md:order-last max-md:self-stretch lg:order-none lg:col-span-3 lg:max-h-[calc(100dvh-8.5rem)] ${
                motion ? "dl-motion" : ""
            }`}
        >
            {/* Physical Lacquered Rosewood-Indigo, Bolted Brass & Procedural Giấy Dó SVG Frame */}
            <LanternAlmanacFrame />

            <div className="dl-cabinet-inner dl-cabinet-enter flex-1">
                {/* ── 1. RECESSED TWILIGHT SKY DIORAMA + SCULPTED 7-LANTERN CORD ── */}
                <div className="dl-sky-canopy shrink-0 px-3 pb-3 pt-3">
                    {/* Drifting twilight moon-cloud, twinkling constellations & floating mini lanterns */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                        <svg
                            className="dl-anim-cloud absolute left-0 top-5 h-7 w-20 text-indigo-200/15"
                            viewBox="0 0 80 32"
                            fill="currentColor"
                        >
                            <path d="M12 26c-7 0-8-9-2-10c0-7 9-9 13-3c3-6 14-5 14 2c6-1 8 8 2 11Z" />
                        </svg>
                        <span className="dl-anim-twinkle absolute left-16 top-2.5 h-1.5 w-1.5 rounded-full bg-amber-200" />
                        <span
                            className="dl-anim-twinkle absolute right-20 top-7 h-1 w-1 rounded-full bg-amber-100"
                            style={{ animationDelay: "0.8s" }}
                        />
                        <span
                            className="dl-anim-twinkle absolute left-1/2 top-4 h-1.5 w-1.5 rounded-full bg-yellow-300"
                            style={{ animationDelay: "1.5s" }}
                        />
                        <span className="dl-anim-float-mini absolute bottom-7 left-7 h-3 w-2 rounded-full bg-amber-400/55 blur-[1px]" />
                        <span
                            className="dl-anim-float-mini absolute bottom-5 right-10 h-2.5 w-2 rounded-full bg-orange-300/45 blur-[1px]"
                            style={{ animationDelay: "2.2s" }}
                        />
                    </div>

                    {/* Title Row: Orbiting Celestial Paw Lantern Hero + Brass Nameplate + Spirit Flame */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={handleHeroLanternTap}
                                aria-label={t("daily.lanternTapHint")}
                                title={t("daily.lanternTapHint")}
                                className="relative cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                <LanternFireflyBurst burstKey={heroBurstKey} />
                                <CelestialLanternHero burstKey={heroBurstKey} size={58} />
                            </button>

                            <div className="min-w-0 space-y-1">
                                <span className="dl-nameplate text-[11px] font-black uppercase tracking-wider">
                                    ✦ {t("daily.subtitle")}
                                </span>
                                <h3 className="font-display text-base font-black uppercase leading-tight tracking-wide text-[#fffbeb] drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]">
                                    {t("daily.title")}
                                </h3>
                            </div>
                        </div>

                        {state && (
                            <button
                                type="button"
                                onClick={handleFlameTap}
                                aria-label={streakText}
                                title={streakText}
                                className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#e2a838] bg-[#0e132c]/90 px-2.5 py-1 text-sm font-black tabular-nums text-[#fef3c7] shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                <SpiritFlameSvg active={state.login.streak > 0} flared={flameFlared} />
                                <span>{state.login.streak}</span>
                            </button>
                        )}
                    </div>

                    {/* 7-Day Sculpted Bulbous Silk Lantern Cord */}
                    {state && !loading && (
                        <section aria-label={t("daily.loginTitle")} className="relative z-10 mt-2.5 max-md:hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-xs font-extrabold uppercase leading-snug tracking-wider text-[#fde68a]">
                                    {t("daily.loginTitle")}
                                </h4>
                                {state.login.canClaim && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            playUiSound("click", 0.35);
                                            onOpenLogin();
                                        }}
                                        className="dl-btn-gold min-h-[34px] rounded-xl px-3 py-1 text-xs font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                                    >
                                        {t("daily.claimLogin")}
                                    </button>
                                )}
                            </div>

                            {/* Curved gold silk catenary cord */}
                            <div className="relative mt-1.5 pt-1">
                                <svg
                                    className="pointer-events-none absolute left-2 right-2 top-5 h-5 w-[calc(100%-1rem)]"
                                    viewBox="0 0 360 22"
                                    preserveAspectRatio="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M 8 3 Q 180 21 352 3"
                                        stroke="#f6cf6f"
                                        strokeOpacity="0.7"
                                        strokeWidth="2"
                                        fill="none"
                                    />
                                </svg>

                                <ul className="relative z-10 grid grid-cols-7 gap-0.5">
                                    {state.login.week.map((d) => (
                                        <DayTile
                                            key={d.day}
                                            day={d}
                                            selected={peekDay?.day === d.day}
                                            onSelect={handleDaySelect}
                                        />
                                    ))}
                                </ul>
                            </div>

                            {/* Interactive Day Gift Peek Pill */}
                            {peekDay && (
                                <p
                                    role="status"
                                    aria-live="polite"
                                    className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-[#e2a838]/55 bg-[#0c1026]/85 px-2.5 py-1 text-xs font-semibold text-[#fef3c7]"
                                >
                                    <span className="truncate">
                                        {t("daily.day", { n: peekDay.day })} · {giftLabel(peekDay.rewardCode, peekDay.rewardAmount)}
                                    </span>
                                    <span className="shrink-0 font-extrabold text-[#fde68a]">
                                        {t(`daily.dayStatus.${peekDay.status}`)}
                                    </span>
                                </p>
                            )}
                        </section>
                    )}
                </div>

                {/* ── 2. HANDMADE GIẤY DÓ PARCHMENT BODY (transparent over SVG paper mat!) ── */}
                <div className="dl-scroll flex flex-1 flex-col gap-3 px-3 pb-3 pt-3 lg:overflow-y-auto">
                    {loading && (
                        <p role="status" className="py-10 text-center text-sm font-bold text-[#4a2e12]">
                            {t("daily.loading")}
                        </p>
                    )}

                    {!loading && error && (
                        <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center">
                            <p className="text-sm font-bold text-[#991b1b]">{t("daily.error")}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    playUiSound("click", 0.35);
                                    onRetry();
                                }}
                                className="dl-btn-indigo rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wide"
                            >
                                {t("retry", { ns: "common" })}
                            </button>
                        </div>
                    )}

                    {state && !loading && (
                        <>
                            {/* Mobile accordion toggle */}
                            <button
                                type="button"
                                className={`w-full rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-wide md:hidden ${
                                    state.login.canClaim ? "dl-btn-gold" : "dl-btn-indigo"
                                }`}
                                aria-expanded={expanded}
                                aria-controls="daily-details"
                                onClick={() => {
                                    playUiSound("click", 0.3);
                                    setExpanded((v) => !v);
                                }}
                                data-track="lobby.daily_toggle"
                            >
                                {expanded
                                    ? t("daily.hideQuests")
                                    : t("daily.showQuests", { done: questsDone, total: state.quests.length })}
                            </button>

                            <div id="daily-details" className={`flex flex-col gap-3 ${expanded ? "" : "max-md:hidden"}`}>
                                {/* Mobile 7-Day Sculpted Lantern Strip */}
                                <section
                                    aria-label={t("daily.loginTitle")}
                                    className="dl-sky-canopy rounded-2xl border border-[#d9a441]/70 p-2.5 md:hidden"
                                >
                                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#fde68a]">
                                            {t("daily.loginTitle")}
                                        </h4>
                                        {state.login.canClaim && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    playUiSound("click", 0.35);
                                                    onOpenLogin();
                                                }}
                                                className="dl-btn-gold min-h-[34px] rounded-xl px-3 py-1 text-xs font-black uppercase"
                                            >
                                                {t("daily.claimLogin")}
                                            </button>
                                        )}
                                    </div>
                                    <ul className="grid grid-cols-7 gap-0.5">
                                        {state.login.week.map((d) => (
                                            <DayTile
                                                key={d.day}
                                                day={d}
                                                selected={peekDay?.day === d.day}
                                                onSelect={handleDaySelect}
                                            />
                                        ))}
                                    </ul>
                                </section>

                                {/* Hanging Jade Guardian Amulet Rack */}
                                <StreakShields count={state.login.shields} max={state.login.maxShields} showLabel />

                                {state.login.missedDaysCovered > 0 && (
                                    <p className="rounded-xl border border-[#93c5fd] bg-[#eff6ff]/95 px-3 py-2 text-xs font-bold text-[#1e3a8a]">
                                        {t("daily.shields.willCover", {
                                            count: state.login.missedDaysCovered,
                                            streak: state.login.streak,
                                        })}
                                    </p>
                                )}

                                {/* Today's Washi-Taped Ruled Parchment Quest Slips */}
                                <section aria-label={t("daily.questsTitle")}>
                                    <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                                        <h4 className="text-xs font-black uppercase leading-snug tracking-wider text-[#4a2b0d]">
                                            {t("daily.questsTitle")}
                                        </h4>
                                        <span className="rounded-full border border-[#c9a161] bg-[#fffbeb]/85 px-2 py-0.5 text-xs font-black tabular-nums text-[#784610]">
                                            {t("daily.progress", { current: questsDone, target: state.quests.length })}
                                        </span>
                                    </div>

                                    <ul className="flex flex-col gap-2.5">
                                        {state.quests.map((q) => (
                                            <QuestRow
                                                key={q.code}
                                                quest={q}
                                                claiming={claiming === q.code}
                                                onClaim={() => onClaimQuest(q.code)}
                                            />
                                        ))}

                                        {/* Lacquered Crimson & Gold Reliquary Bonus Shrine (2-tier spacious typography) */}
                                        <li className="dl-shrine-card mt-0.5 flex flex-col gap-2.5 p-3 text-amber-50">
                                            <LanternFireflyBurst burstKey={chestBurstKey} />

                                            {/* Top Tier: Chest + Full-Width Title & Crisp Instruction */}
                                            <div className="flex items-center gap-3">
                                                <ChestIcon
                                                    open={state.bonus.claimed}
                                                    claimable={state.bonus.claimable}
                                                    className="h-14 w-14"
                                                />
                                                <div className="min-w-0 flex-1 space-y-0.5">
                                                    <p className="font-display text-[15px] font-black leading-snug tracking-wide text-[#fef3c7] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                                                        {t("daily.bonusTitle")}
                                                    </p>
                                                    <p className="text-xs leading-relaxed text-[#e2e8f0]">
                                                        {t("daily.bonusDesc")}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Bottom Tier: 3 Spirit-Lantern Orbs + Loot Pills / Claim CTA */}
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-300/20 pt-2">
                                                {/* 3 Spirit-Lantern Progress Orbs + compact 0/3 counter */}
                                                <div
                                                    className="inline-flex items-center gap-1.5"
                                                    aria-label={t("daily.lanternOrbs", {
                                                        current: state.bonus.claimed ? state.quests.length : questsClaimed,
                                                        total: state.quests.length,
                                                    })}
                                                    title={t("daily.lanternOrbs", {
                                                        current: state.bonus.claimed ? state.quests.length : questsClaimed,
                                                        total: state.quests.length,
                                                    })}
                                                >
                                                    {state.quests.map((q, idx) => {
                                                        const lit = idx < questsClaimed || state.bonus.claimed;
                                                        return (
                                                            <span
                                                                key={q.code}
                                                                aria-hidden="true"
                                                                className={`inline-flex h-4 w-3.5 items-center justify-center rounded-full border transition-all duration-300 ${
                                                                    lit
                                                                        ? "dl-anim-orb border-amber-100 bg-gradient-to-b from-[#fef08a] to-[#f59e0b] shadow-[0_0_9px_#fbbf24]"
                                                                        : "border-indigo-300/45 bg-indigo-950/85"
                                                                }`}
                                                                style={lit ? { animationDelay: `${idx * 0.35}s` } : undefined}
                                                            />
                                                        );
                                                    })}
                                                    <span className="ml-0.5 whitespace-nowrap text-xs font-extrabold tabular-nums text-[#fde68a]">
                                                        {t("daily.progress", {
                                                            current: state.bonus.claimed ? state.quests.length : questsClaimed,
                                                            target: state.quests.length,
                                                        })}
                                                    </span>
                                                </div>

                                                {/* Loot Pills & Action */}
                                                <div className="flex items-center gap-1.5">
                                                    {state.bonus.grantsShield && !state.bonus.claimed && (
                                                        <span
                                                            title={t("daily.bonusShield")}
                                                            aria-label={t("daily.bonusShield")}
                                                            className="inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-400/55 bg-emerald-950/75 px-2 py-1 text-xs font-extrabold text-[#6ee7b7]"
                                                        >
                                                            <LanternRewardIcon kind="jadeShield" size={14} />
                                                            <span>{t("daily.bonusShieldPill")}</span>
                                                        </span>
                                                    )}

                                                    {state.bonus.claimed ? (
                                                        <LotusCheckSeal label={t("daily.claimed")} animate size={36} />
                                                    ) : state.bonus.claimable ? (
                                                        <button
                                                            type="button"
                                                            disabled={claiming === "BONUS"}
                                                            onClick={handleClaimBonus}
                                                            aria-label={`${t("daily.bonusTitle")}: ${t("daily.claim", { xp: state.bonus.rewardXp })}`}
                                                            className="dl-btn-gold dl-anim-ember min-h-[34px] min-w-[68px] shrink-0 rounded-xl px-3 py-1 text-xs font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                                                        >
                                                            {claiming === "BONUS" ? "…" : t("daily.collect")}
                                                        </button>
                                                    ) : (
                                                        <span
                                                            aria-label={t("daily.xp", { xp: state.bonus.rewardXp })}
                                                            className="inline-flex min-h-[32px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-amber-300/55 bg-[#0e132c]/90 px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#fde68a]"
                                                        >
                                                            <LanternXpGemSvg size={14} />+{state.bonus.rewardXp}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </li>
                                    </ul>
                                </section>

                                {/* Countdown Reset Row */}
                                <div className="flex items-center justify-between px-1 text-xs font-bold text-[#5b3b18]">
                                    <span>{t("daily.resetsIn")}</span>
                                    <Countdown seconds={state.secondsUntilReset} onZero={onNewDay} />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Play Now CTA */}
                    <button
                        type="button"
                        onClick={() => {
                            playUiSound("click", 0.4);
                            onPlayNow();
                        }}
                        data-tour="play"
                        data-track="lobby.play"
                        className="dl-btn-jade min-h-[48px] w-full rounded-2xl px-4 py-3 font-display text-base font-black uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                    >
                        {t("daily.playNow")}
                    </button>
                </div>
            </div>
        </aside>
    );
}
