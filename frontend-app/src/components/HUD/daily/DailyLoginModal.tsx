import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../../ui/Modal";
import type { DailyDay, DailyGrant, DailyState } from "../../../services/dailyApi";
import { useGamePrefs } from "../../../utils/gamePrefs";
import { playSfx, playUiSound } from "../../../utils/uiSound";
import { PETALS } from "./dailyAssets";
import {
    CelestialLanternHero,
    LacquerChestDisplay,
    LanternAlmanacFrame,
    LanternFireflyBurst,
    LanternLockSvg,
    LanternRewardIcon,
    type LanternRewardKind,
    LotusCheckSeal,
    SculptedSilkLanternBg,
    SpiritFlameSvg,
} from "./LanternDailyArt";
import StreakShields from "./StreakShields";
import "./dailyLantern.css";

type Props = {
    open: boolean;
    state: DailyState;
    claiming: boolean;
    onClaim: () => Promise<DailyState | undefined>;
    onClose: () => void;
};

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Falling blossom petals shown after a successful claim alongside lantern fireflies. */
function PetalBurst() {
    const petals = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => ({
                src: PETALS[i % PETALS.length],
                left: 4 + ((i * 37) % 92),
                delay: (i % 7) * 0.22,
                size: 22 + ((i * 13) % 20),
                drift: (i % 2 === 0 ? 1 : -1) * (30 + ((i * 17) % 50)),
                spin: 180 + ((i * 53) % 260),
            })),
        []
    );
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {petals.map((p, i) => (
                <img
                    key={i}
                    src={p.src}
                    alt=""
                    width={p.size}
                    height={p.size}
                    className="absolute top-0 animate-petal-fall opacity-0"
                    style={
                        {
                            left: `${p.left}%`,
                            width: p.size,
                            height: p.size,
                            animationDelay: `${p.delay}s`,
                            "--petal-drift": `${p.drift}px`,
                            "--petal-spin": `${p.spin}deg`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}

const HELPER_ICON: Record<string, LanternRewardKind> = {
    SPARKLE_HINT: "sparkleHint",
    STREAK_SHIELD: "jadeShield",
    WONDER_WHISPER: "starWhisper",
};

/** Short label for what a login day gives ("20 Paw Coins", "Sparkle hint", "Gold frame"). */
// eslint-disable-next-line react-refresh/only-export-components
export function useGiftLabel() {
    const { t } = useTranslation("game");
    const { t: tShop } = useTranslation("shop");
    return (code: string | null, amount: number) =>
        code ? tShop(`items.${code}.name`) : t("daily.gift.coins", { count: amount });
}

const CORD_OFFSETS = [0, 3, 6, 8, 6, 3, 0];

/**
 * True sculpted bulbous Vietnamese Hội An silk lantern tile.
 * Clean 3-zone layout so text NEVER collides with the brass lantern caps or tassel:
 *   1. Crisp day eyebrow above the silk cord (`NGÀY 1` / `1`)
 *   2. Pure glowing bulbous silk lantern housing ONLY the centered reward emblem
 *   3. High-contrast reward pill cleanly anchored below the tassel (`+20`, `Khung mới!`)
 */
export function DayTile({
    day: d,
    large = false,
    onSelect,
    selected = false,
}: {
    day: DailyDay;
    large?: boolean;
    onSelect?: (day: DailyDay) => void;
    selected?: boolean;
}) {
    const { t } = useTranslation("game");
    const giftLabel = useGiftLabel();
    const [kickCount, setKickCount] = useState(0);
    const [burstKey, setBurstKey] = useState(0);
    const { day, status } = d;
    const isToday = status === "TODAY";
    const claimed = status === "CLAIMED";
    const isChest = d.rewardKind === "CHEST";
    const iconSize = large ? 32 : 19;

    const amount =
        d.rewardKind === "COINS" || (isChest && !d.rewardCode)
            ? `+${d.rewardAmount}`
            : isChest
              ? large
                  ? t("daily.gift.newFrame")
                  : ""
              : "+1";

    const rewardKind: LanternRewardKind = isChest
        ? "lacquerChest"
        : d.rewardKind === "ITEM" && d.rewardCode
          ? HELPER_ICON[d.rewardCode] ?? "gift"
          : "pawCoin";

    const cordOffset = large ? CORD_OFFSETS[(day - 1) % CORD_OFFSETS.length] * 0.7 : CORD_OFFSETS[(day - 1) % CORD_OFFSETS.length] ?? 0;

    function handleClick() {
        setKickCount((k) => k + 1);
        setBurstKey((k) => k + 1);
        playUiSound("tap", 0.26);
        onSelect?.(d);
    }

    const label = `${t("daily.day", { n: day })}, ${giftLabel(d.rewardCode, d.rewardAmount)}, ${t(`daily.dayStatus.${status}`)}`;

    const dayPillCls = isToday
        ? "bg-[#fde047] text-[#2c1202] shadow-[0_1px_6px_rgba(251,191,36,0.55)]"
        : claimed
          ? "bg-emerald-900/80 text-[#a7f3d0] border border-emerald-400/45"
          : "bg-[#111633]/85 text-[#dbeafe] border border-indigo-300/25";

    const amountPillCls = isToday
        ? "bg-[#fef08a] text-[#2c1202] border border-[#b45309]/40 shadow-sm"
        : claimed
          ? "bg-emerald-950/90 text-[#6ee7b7] border border-emerald-400/45"
          : "bg-[#0e132c]/90 text-[#fef3c7] border border-amber-200/25";

    return (
        <li
            className={`relative flex flex-col items-center ${isChest && large ? "col-span-3 sm:col-span-1" : ""}`}
            style={{ marginTop: cordOffset }}
        >
            <button
                type="button"
                onClick={handleClick}
                aria-label={label}
                aria-pressed={selected || undefined}
                className={[
                    "group relative flex w-full flex-col items-center rounded-xl transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",
                    selected ? "scale-105" : "hover:-translate-y-0.5",
                ].join(" ")}
            >
                <LanternFireflyBurst burstKey={burstKey} />

                {/* 1. Day Eyebrow (cleanly ABOVE the lantern brass finial) */}
                <span
                    aria-hidden="true"
                    className={`mb-1 whitespace-nowrap rounded-full font-black uppercase leading-none ${
                        large ? "px-2 py-0.5 text-[11px] tracking-wide" : "px-1.5 py-0.5 text-[11px]"
                    } ${dayPillCls}`}
                >
                    {large ? t("daily.day", { n: day }) : day}
                </span>

                {/* 2. Pure Sculpted Bulbous Silk Lantern Housing ONLY the Centered Reward Icon */}
                <div
                    key={kickCount > 0 ? `k-${kickCount}` : "idle"}
                    className={[
                        "relative flex w-full items-center justify-center",
                        large ? "h-[96px] max-w-[82px]" : "h-[64px]",
                        isToday ? "dl-anim-ember" : "",
                        selected ? "drop-shadow-[0_0_8px_rgba(253,224,71,0.75)]" : "",
                        kickCount > 0 ? "dl-anim-kick" : "dl-anim-sway",
                    ].join(" ")}
                    style={kickCount > 0 ? undefined : { animationDelay: `${(day - 1) * 0.28}s` }}
                >
                    <SculptedSilkLanternBg status={status} />

                    {/* Centered Reward Emblem inside the silk belly (offset slightly up from tassel) */}
                    <span className={`relative z-10 flex items-center justify-center ${large ? "-mt-3.5" : "-mt-2.5"}`}>
                        {isChest && large ? (
                            <LacquerChestDisplay open={claimed} claimable={isToday} className="h-11 w-11" />
                        ) : (
                            <LanternRewardIcon kind={rewardKind} size={iconSize} dimmed={status === "UPCOMING"} />
                        )}
                    </span>

                    {claimed && (
                        <span className="absolute -right-0.5 top-1 z-20">
                            <LotusCheckSeal label={t("daily.claimed")} size={large ? 22 : 16} ribbons={false} />
                        </span>
                    )}
                    {status === "UPCOMING" && (
                        <span className="absolute right-0 top-1 z-20">
                            <LanternLockSvg size={large ? 14 : 11} />
                        </span>
                    )}
                </div>

                {/* 3. Crisp Reward Value Pill (cleanly BELOW the tassel, never colliding!) */}
                {(amount || claimed) && (
                    <span
                        aria-hidden="true"
                        className={`mt-1 max-w-full whitespace-nowrap rounded-full font-black leading-none tabular-nums ${
                            large ? "px-2 py-1 text-xs" : "px-1.5 py-0.5 text-[11px]"
                        } ${amountPillCls}`}
                    >
                        {claimed && !large ? "✓" : amount}
                    </span>
                )}
            </button>
        </li>
    );
}

export default function DailyLoginModal({ open, state, claiming, onClaim, onClose }: Props) {
    const { t } = useTranslation("game");
    const giftLabel = useGiftLabel();
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    const [granted, setGranted] = useState<DailyGrant | null>(null);
    const [shieldsUsed, setShieldsUsed] = useState(0);
    const [error, setError] = useState(false);
    const [burstKey, setBurstKey] = useState(0);

    const claimedNow = granted !== null;
    const streak = state.login.streak;

    async function handleClaim() {
        setError(false);
        try {
            const next = await onClaim();
            if (next?.login.granted) {
                setGranted(next.login.granted);
                setShieldsUsed(next.login.shieldsUsed);
                setBurstKey((k) => k + 1);
                playSfx("reward", 0.55);
            }
        } catch {
            setError(true);
            playSfx("error", 0.4);
        }
    }

    return (
        <Modal
            open={open}
            title={t(claimedNow ? "daily.modal.claimedTitle" : "daily.modal.title")}
            onClose={onClose}
            size="lg"
            tone="bare"
        >
            <div className={`dl-root dl-cabinet overflow-y-auto ${motion ? "dl-motion" : ""}`}>
                <LanternAlmanacFrame />

                <div className="dl-cabinet-inner dl-sky-canopy flex flex-col">
                    {claimedNow && <PetalBurst />}
                    <LanternFireflyBurst burstKey={burstKey} />

                    {/* Decorative twilight stars kept strictly in outer sky corners (never over text!) */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                        <span className="dl-anim-twinkle absolute left-6 top-16 h-1.5 w-1.5 rounded-full bg-amber-200" />
                        <span
                            className="dl-anim-twinkle absolute right-8 top-14 h-1.5 w-1.5 rounded-full bg-yellow-200"
                            style={{ animationDelay: "1.1s" }}
                        />
                        <span className="dl-anim-float-mini absolute bottom-20 left-5 h-3 w-2 rounded-full bg-amber-400/45 blur-[1px]" />
                        <span
                            className="dl-anim-float-mini absolute bottom-24 right-6 h-2.5 w-2 rounded-full bg-orange-300/40 blur-[1px]"
                            style={{ animationDelay: "2s" }}
                        />
                    </div>

                    {/* ── 1. UNIFIED PAVILION TITLE BAR (replaces clashing cyan/grey Modal header) ── */}
                    <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[#e4b04a]/35 bg-[#0e132d]/75 px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="dl-nameplate shrink-0 text-[11px] font-black uppercase tracking-wider">
                                ✦ {t("daily.subtitle")}
                            </span>
                            <h3 className="truncate font-display text-base font-black uppercase tracking-wide text-[#fffbeb] sm:text-lg">
                                {t(claimedNow ? "daily.modal.claimedTitle" : "daily.modal.title")}
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                playUiSound("click", 0.3);
                                onClose();
                            }}
                            aria-label={t("close", { ns: "common" })}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e4b04a]/70 bg-[#1a2146] text-[#fef3c7] transition-transform hover:scale-105 hover:bg-[#273164] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>

                    {/* ── 2. HERO GREETING & UNIFIED STATUS STRIP ── */}
                    <div className="relative z-10 px-4 pb-4 pt-5 sm:px-6">
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                            <button
                                type="button"
                                onClick={() => {
                                    playSfx("pop", 0.34);
                                    setBurstKey((k) => k + 1);
                                }}
                                aria-label={t("daily.lanternTapHint")}
                                title={t("daily.lanternTapHint")}
                                className="cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                <CelestialLanternHero burstKey={burstKey} size={96} />
                            </button>

                            <div className="min-w-0 flex-1 text-center sm:text-left">
                                <p className="font-display text-xl font-black leading-snug text-[#fffbeb] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] sm:text-2xl">
                                    {t("daily.modal.greeting")}
                                </p>
                                <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#dbeafe]">
                                    {t("daily.loginSubtitle")}
                                </p>

                                {/* Single Clean Horizontal Status Row: Streak Pill + Jade Shields */}
                                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                                    {claimedNow ? (
                                        <p className="dl-anim-ember inline-flex items-center gap-2 rounded-xl border-2 border-[#fef08a] bg-gradient-to-r from-[#fde047] to-[#f59e0b] px-4 py-1.5 text-sm font-black text-[#271002] sm:text-base">
                                            <LanternRewardIcon kind="gift" size={20} />
                                            {granted &&
                                                (granted.coinsInstead > 0
                                                    ? t("daily.modal.gainedInstead", {
                                                          item: giftLabel(granted.code, 1),
                                                          coins: granted.coinsInstead,
                                                      })
                                                    : granted.kind === "CHEST" && granted.code
                                                      ? t("daily.modal.gainedFrame", { name: giftLabel(granted.code, 1) })
                                                      : t("daily.modal.gained", { gift: giftLabel(granted.code, granted.amount) }))}
                                        </p>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4b04a]/75 bg-[#0e132c]/85 px-3 py-1.5 text-xs font-extrabold text-[#fef3c7]">
                                            <SpiritFlameSvg active={streak > 0} />
                                            <span>{streak > 0 ? t("daily.streak", { count: streak }) : t("daily.noStreak")}</span>
                                        </span>
                                    )}

                                    <StreakShields count={state.login.shields} max={state.login.maxShields} showLabel compact />
                                </div>
                            </div>
                        </div>

                        {!claimedNow && state.login.missedDaysCovered > 0 && (
                            <p className="mt-4 rounded-xl border border-emerald-300/50 bg-emerald-950/65 px-3.5 py-2 text-center text-sm font-bold text-emerald-100">
                                {t("daily.shields.willCover", { count: state.login.missedDaysCovered, streak })}
                            </p>
                        )}
                        {claimedNow && shieldsUsed > 0 && (
                            <p className="mt-4 rounded-xl border border-emerald-300/60 bg-emerald-900/75 px-3.5 py-2 text-center text-sm font-extrabold text-emerald-100">
                                {t("daily.shields.saved", { count: shieldsUsed })}
                            </p>
                        )}

                        {/* ── 3. FESTIVE 7-LANTERN GALLERY ON CURVED GOLD SILK CORD ── */}
                        <div className="relative mt-6 rounded-2xl border border-[#e4b04a]/30 bg-[#0d1129]/55 px-3 pb-4 pt-3.5">
                            {/* Curved gold silk cord spanning across the 7 lanterns on tablet/desktop */}
                            <svg
                                className="pointer-events-none absolute left-6 right-6 top-8 hidden h-7 w-[calc(100%-3rem)] sm:block"
                                viewBox="0 0 640 28"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M 8 4 Q 320 26 632 4"
                                    stroke="#f6cf6f"
                                    strokeOpacity="0.65"
                                    strokeWidth="2"
                                    fill="none"
                                />
                            </svg>

                            <ul className="relative z-10 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-7 sm:gap-2">
                                {state.login.week.map((d) => (
                                    <DayTile key={d.day} day={d} large />
                                ))}
                            </ul>
                        </div>

                        {claimedNow && (
                            <p role="status" className="mt-4 text-center text-sm font-semibold text-[#fde68a]">
                                {t("daily.modal.streakNow", { count: state.login.streak, next: (state.login.streak % 7) + 1 })}
                            </p>
                        )}
                        {error && (
                            <p role="alert" className="mt-4 text-center text-sm font-bold text-[#fecaca]">
                                {t("daily.claimError")}
                            </p>
                        )}
                    </div>

                    {/* ── 4. UNIFIED PAVILION FOOTER ── */}
                    <div className="relative z-10 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#e4b04a]/35 bg-[#0d1129]/80 px-4 py-3 sm:px-6">
                        {claimedNow ? (
                            <button
                                type="button"
                                onClick={() => {
                                    playUiSound("click", 0.35);
                                    onClose();
                                }}
                                className="dl-btn-jade min-h-[44px] rounded-xl px-6 py-2.5 text-sm font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
                            >
                                {t("daily.modal.continue")}
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        playUiSound("click", 0.3);
                                        onClose();
                                    }}
                                    className="dl-btn-indigo min-h-[44px] rounded-xl px-5 py-2.5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                                >
                                    {t("daily.modal.later")}
                                </button>
                                <button
                                    type="button"
                                    disabled={!state.login.canClaim || claiming}
                                    onClick={() => void handleClaim()}
                                    className="dl-btn-gold inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-black uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                                >
                                    <LanternRewardIcon kind="gift" size={18} />
                                    {claiming ? t("daily.loading") : t("daily.claimGift")}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
}
