import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { DailyQuest, DailyQuestCode, DailyState } from "../../../services/dailyApi";
import GameButton from "../skin/GameButton";
import GamePanel, { GameWell } from "../skin/GamePanel";
import SkinFrame, { skinStyle } from "../skin/SkinFrame";
import { UI_SPRITES } from "../skin/uiSkin";
import GameIcon from "../skin/GameIcon";
import ChestIcon from "./ChestIcon";
import { DayTile } from "./DailyLoginModal";
import StreakShields from "./StreakShields";
import { QUEST_ICONS, formatCountdown } from "./dailyAssets";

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

    return <span className="font-bold tabular-nums text-[#b45309]">{formatCountdown(left)}</span>;
}

/** Thin pack progress bar (input field track + glossy yellow fill). */
function MiniBar({ value, max, label }: { value: number; max: number; label: string }) {
    const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
    return (
        <SkinFrame
            skin="barTrack"
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={value}
            className="relative h-[22px] w-full"
        >
            {pct > 0 && (
                <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 transition-[width] duration-500"
                    style={{ ...skinStyle("barFill"), width: `${pct}%`, minWidth: 8 }}
                />
            )}
        </SkinFrame>
    );
}

function Claimed({ label }: { label: string }) {
    return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center" title={label}>
            <img src={UI_SPRITES.checkGreen} alt="" aria-hidden="true" className="h-8 w-8" />
            <span className="sr-only">{label}</span>
        </span>
    );
}

function QuestRow({ quest, claiming, onClaim }: { quest: DailyQuest; claiming: boolean; onClaim: () => void }) {
    const { t } = useTranslation("game");
    const title = t(`daily.quests.${quest.code}.title`, { count: quest.target });

    return (
        <GameWell as="li" className="flex items-center gap-2 py-1 pl-1 pr-1">
            <img
                src={QUEST_ICONS[quest.code]}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                className={`h-9 w-9 shrink-0 object-contain ${quest.claimed ? "opacity-50" : ""}`}
            />
            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug">{title}</p>
                <div className="mt-1 flex items-center gap-2">
                    <MiniBar value={quest.progress} max={quest.target} label={title} />
                    <span className="w-9 shrink-0 text-right text-xs font-bold tabular-nums text-[#3b3f58]">
                        {t("daily.progress", { current: quest.progress, target: quest.target })}
                    </span>
                </div>
            </div>
            {quest.claimed ? (
                <Claimed label={t("daily.claimed")} />
            ) : (
                <GameButton
                    size="sm"
                    color="green"
                    disabled={!quest.completed}
                    loading={claiming}
                    onClick={onClaim}
                    data-track="lobby.daily_claim"
                    aria-label={`${title}: ${t("daily.claim", { xp: quest.rewardXp })}`}
                    className="min-w-[64px] shrink-0"
                >
                    {quest.completed ? (
                        t("daily.collect")
                    ) : (
                        <>
                            <GameIcon name="xp" size={14} />+{quest.rewardXp}
                        </>
                    )}
                </GameButton>
            )}
        </GameWell>
    );
}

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
    // Phones: quests fold away behind a toggle so the globe and Play stay in view.
    const [expanded, setExpanded] = useState(false);
    const questsDone = state ? state.quests.filter((q) => q.completed).length : 0;

    const streakText = state
        ? state.login.streak > 0
            ? t("daily.streak", { count: state.login.streak })
            : t("daily.noStreak")
        : "";
    // Compact chip (flame + number) so the panel title isn't truncated; full text for AT + tooltip.
    const streakChip = state && (
        <span
            role="img"
            aria-label={streakText}
            title={streakText}
            className="flex shrink-0 items-center gap-1 rounded-md bg-white/90 px-2 py-0.5 text-sm font-extrabold tabular-nums text-[#b45309]"
        >
            <GameIcon name="fire" size={18} />
            {state.login.streak}
        </span>
    );

    return (
        <GamePanel
            as="aside"
            data-tour="daily"
            title={t("daily.title")}
            headerExtra={streakChip}
            className="pointer-events-auto order-first col-span-12 self-center max-md:order-last max-md:self-stretch lg:order-none lg:col-span-3 lg:max-h-[calc(100dvh-8.5rem)]"
            bodyClassName="flex flex-col gap-3 lg:overflow-y-auto"
        >
            {loading && (
                <p role="status" className="py-10 text-center text-sm font-semibold">
                    {t("daily.loading")}
                </p>
            )}

            {!loading && error && (
                <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center">
                    <p className="text-sm font-bold text-[#b91c1c]">{t("daily.error")}</p>
                    <GameButton color="blue" size="sm" onClick={onRetry}>
                        {t("retry", { ns: "common" })}
                    </GameButton>
                </div>
            )}

            {state && !loading && (
                <>
                    <GameButton
                        color={state.login.canClaim ? "yellow" : "blue"}
                        className="w-full md:hidden"
                        aria-expanded={expanded}
                        aria-controls="daily-details"
                        onClick={() => setExpanded((v) => !v)}
                        data-track="lobby.daily_toggle"
                    >
                        {expanded
                            ? t("daily.hideQuests")
                            : t("daily.showQuests", { done: questsDone, total: state.quests.length })}
                    </GameButton>
                    <div id="daily-details" className={`flex flex-col gap-3 ${expanded ? "" : "max-md:hidden"}`}>
                    <section aria-label={t("daily.loginTitle")}>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#3b3f58]">{t("daily.loginTitle")}</h4>
                            {state.login.canClaim && (
                                <GameButton size="sm" color="yellow" onClick={onOpenLogin}>
                                    {t("daily.claimLogin")}
                                </GameButton>
                            )}
                        </div>
                        <ul className="grid grid-cols-7 gap-1">
                            {state.login.week.map((d) => (
                                <DayTile key={d.day} day={d} />
                            ))}
                        </ul>
                        <div className="mt-1.5 px-0.5">
                            <StreakShields count={state.login.shields} max={state.login.maxShields} showLabel />
                        </div>
                        {state.login.missedDaysCovered > 0 && (
                            <p className="mt-1 text-xs font-bold text-[#1e3a8a]">
                                {t("daily.shields.willCover", { count: state.login.missedDaysCovered, streak: state.login.streak })}
                            </p>
                        )}
                    </section>

                    <section aria-label={t("daily.questsTitle")}>
                        <h4 className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3b3f58]">{t("daily.questsTitle")}</h4>
                        <ul className="flex flex-col gap-1.5">
                            {state.quests.map((q) => (
                                <QuestRow key={q.code} quest={q} claiming={claiming === q.code} onClaim={() => onClaimQuest(q.code)} />
                            ))}

                            <GameWell as="li" className="flex items-center gap-2 py-1 pl-1 pr-1">
                                <ChestIcon open={state.bonus.claimed} className="h-9 w-9 shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold leading-snug">{t("daily.bonusTitle")}</p>
                                    <p className="text-xs text-[#3b3f58]">{t("daily.bonusDesc")}</p>
                                    {state.bonus.grantsShield && !state.bonus.claimed && (
                                        <p className="flex items-center gap-1 text-xs font-bold text-[#1e3a8a]">
                                            <GameIcon name="shield" size={16} />
                                            {t("daily.bonusShield")}
                                        </p>
                                    )}
                                </div>
                                {state.bonus.claimed ? (
                                    <Claimed label={t("daily.claimed")} />
                                ) : (
                                    <GameButton
                                        size="sm"
                                        color="yellow"
                                        disabled={!state.bonus.claimable}
                                        loading={claiming === "BONUS"}
                                        onClick={() => onClaimQuest("BONUS")}
                                        aria-label={`${t("daily.bonusTitle")}: ${t("daily.claim", { xp: state.bonus.rewardXp })}`}
                                        className="min-w-[64px] shrink-0"
                                    >
                                        {state.bonus.claimable ? (
                                            t("daily.collect")
                                        ) : (
                                            <>
                                                <GameIcon name="xp" size={14} />+{state.bonus.rewardXp}
                                            </>
                                        )}
                                    </GameButton>
                                )}
                            </GameWell>
                        </ul>
                    </section>

                    <div className="flex items-center justify-between px-1 text-xs font-semibold text-[#3b3f58]">
                        <span>{t("daily.resetsIn")}</span>
                        <Countdown seconds={state.secondsUntilReset} onZero={onNewDay} />
                    </div>
                    </div>
                </>
            )}

            <GameButton color="green" size="lg" className="w-full" onClick={onPlayNow} data-tour="play" data-track="lobby.play">
                {t("daily.playNow")}
            </GameButton>
        </GamePanel>
    );
}
