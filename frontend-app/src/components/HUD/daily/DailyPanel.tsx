import { useEffect, useState } from "react";
import { Check, Flame, Gift } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { DailyQuest, DailyQuestCode, DailyState } from "../../../services/dailyApi";
import ChestIcon from "./ChestIcon";
import { DayTile } from "./DailyLoginModal";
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

    return <span className="font-mono font-bold tracking-wider text-orange-300">{formatCountdown(left)}</span>;
}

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
    const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
    const count = quest.target;

    return (
        <li className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/40 p-3">
            <span
                aria-hidden="true"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    quest.claimed ? "bg-emerald-500/15" : "bg-white/5"
                }`}
            >
                <img
                    src={QUEST_ICONS[quest.code]}
                    alt=""
                    width={32}
                    height={32}
                    loading="lazy"
                    decoding="async"
                    className={`h-8 w-8 object-contain ${quest.claimed ? "opacity-50" : ""}`}
                />
            </span>

            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug text-white">{t(`daily.quests.${quest.code}.title`, { count })}</p>
                <div className="mt-1.5 flex items-center gap-2">
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={quest.target}
                        aria-valuenow={quest.progress}
                        aria-label={t(`daily.quests.${quest.code}.title`, { count })}
                        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800"
                    >
                        <div
                            className={`h-full rounded-full transition-[width] duration-500 ${
                                quest.completed ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-sky-400"
                            }`}
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                    <span className="w-10 shrink-0 text-right text-[11px] font-bold text-slate-300">
                        {t("daily.progress", { current: quest.progress, target: quest.target })}
                    </span>
                </div>
            </div>

            {quest.claimed ? (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center text-emerald-400" title={t("daily.claimed")}>
                    <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                    <span className="sr-only">{t("daily.claimed")}</span>
                </span>
            ) : (
                <button
                    type="button"
                    disabled={!quest.completed || claiming}
                    aria-busy={claiming || undefined}
                    aria-label={`${t(`daily.quests.${quest.code}.title`, { count })}: ${t("daily.claim", { xp: quest.rewardXp })}`}
                    onClick={onClaim}
                    className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                        quest.completed
                            ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 hover:bg-amber-300"
                            : "bg-white/5 text-slate-400"
                    } disabled:cursor-not-allowed`}
                >
                    {quest.completed ? t("daily.collect") : `+${quest.rewardXp}`}
                </button>
            )}
        </li>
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

    return (
        <div className="pointer-events-auto order-first col-span-12 flex flex-col gap-4 self-center lg:order-none lg:max-h-[calc(100dvh-8.5rem)] lg:overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl backdrop-blur-md lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-slate-100">
                    <Gift className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    {t("daily.title")}
                </h3>
                {state && (
                    <span className="flex items-center gap-1 rounded-md border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-xs font-bold text-orange-300">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        {state.login.streak > 0 ? t("daily.streak", { count: state.login.streak }) : t("daily.noStreak")}
                    </span>
                )}
            </div>

            {loading && (
                <p role="status" className="py-10 text-center text-sm text-slate-300">
                    {t("daily.loading")}
                </p>
            )}

            {!loading && error && (
                <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center">
                    <p className="text-sm font-semibold text-red-300">{t("daily.error")}</p>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="min-h-[44px] rounded-xl border border-white/20 px-4 text-sm font-bold text-white hover:bg-white/10"
                    >
                        {t("retry", { ns: "common" })}
                    </button>
                </div>
            )}

            {state && !loading && (
                <>
                    {/* Login streak strip */}
                    <section aria-label={t("daily.loginTitle")}>
                        <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t("daily.loginTitle")}</h4>
                            {state.login.canClaim && (
                                <button
                                    type="button"
                                    onClick={onOpenLogin}
                                    className="min-h-[44px] rounded-lg bg-amber-400 px-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/30 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                                >
                                    {t("daily.claimLogin")}
                                </button>
                            )}
                        </div>
                        <ul className="grid grid-cols-7 gap-1">
                            {state.login.week.map((d) => (
                                <DayTile key={d.day} day={d.day} rewardXp={d.rewardXp} status={d.status} />
                            ))}
                        </ul>
                    </section>

                    {/* Quests */}
                    <section aria-label={t("daily.questsTitle")}>
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{t("daily.questsTitle")}</h4>
                        <ul className="flex flex-col gap-2">
                            {state.quests.map((q) => (
                                <QuestRow
                                    key={q.code}
                                    quest={q}
                                    claiming={claiming === q.code}
                                    onClaim={() => onClaimQuest(q.code)}
                                />
                            ))}

                            <li
                                className={`flex items-center gap-3 rounded-xl border p-3 ${
                                    state.bonus.claimable
                                        ? "border-amber-300/60 bg-amber-400/10 shadow-[0_0_16px_rgba(251,191,36,0.25)]"
                                        : "border-white/10 bg-slate-950/40"
                                }`}
                            >
                                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5">
                                    <ChestIcon open={state.bonus.claimed} className="h-9 w-9" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold leading-snug text-white">{t("daily.bonusTitle")}</p>
                                    <p className="text-[11px] text-slate-400">{t("daily.bonusDesc")}</p>
                                </div>
                                {state.bonus.claimed ? (
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center text-emerald-400">
                                        <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                                        <span className="sr-only">{t("daily.claimed")}</span>
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={!state.bonus.claimable || claiming === "BONUS"}
                                        aria-busy={claiming === "BONUS" || undefined}
                                        aria-label={`${t("daily.bonusTitle")}: ${t("daily.claim", { xp: state.bonus.rewardXp })}`}
                                        onClick={() => onClaimQuest("BONUS")}
                                        className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                                            state.bonus.claimable
                                                ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 hover:bg-amber-300"
                                                : "bg-white/5 text-slate-400"
                                        } disabled:cursor-not-allowed`}
                                    >
                                        {state.bonus.claimable ? t("daily.collect") : `+${state.bonus.rewardXp}`}
                                    </button>
                                )}
                            </li>
                        </ul>
                    </section>

                    <div className="flex items-center justify-between px-1 text-xs text-slate-400">
                        <span>{t("daily.resetsIn")}</span>
                        <Countdown seconds={state.secondsUntilReset} onZero={onNewDay} />
                    </div>
                </>
            )}

            <button
                type="button"
                onClick={onPlayNow}
                className="min-h-[52px] w-full rounded-xl bg-emerald-500 text-base font-black tracking-widest text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 active:translate-y-0"
            >
                {t("daily.playNow")}
            </button>
        </div>
    );
}
