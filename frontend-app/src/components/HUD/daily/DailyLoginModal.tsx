import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Check, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../ui/Button";
import Modal from "../../ui/Modal";
import type { DailyState } from "../../../services/dailyApi";
import ChestIcon from "./ChestIcon";
import { DAY_ICONS, MASCOT, PETALS } from "./dailyAssets";

type Props = {
    open: boolean;
    state: DailyState;
    claiming: boolean;
    onClaim: () => Promise<DailyState | undefined>;
    onClose: () => void;
};

/** Falling blossom petals (existing /vfx art) shown after a successful claim. */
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

export function DayTile({ day, rewardXp, status, large = false }: { day: number; rewardXp: number; status: string; large?: boolean }) {
    const { t } = useTranslation("game");
    const icon = DAY_ICONS[day - 1];
    const isToday = status === "TODAY";
    const claimed = status === "CLAIMED";
    const isChest = day === 7;

    return (
        <li
            aria-label={`${t("daily.day", { n: day })}, ${t("daily.xp", { xp: rewardXp })}, ${t(`daily.dayStatus.${status}`)}`}
            className={[
                "relative flex flex-col items-center rounded-2xl border px-1 py-2 text-center transition",
                large ? "min-h-[116px] px-2 py-3" : "min-h-[84px]",
                isChest && large ? "col-span-3 sm:col-span-1" : "",
                isToday
                    ? "border-amber-300/70 bg-gradient-to-b from-amber-400/25 to-amber-600/10 shadow-[0_0_18px_rgba(251,191,36,0.35)] ring-1 ring-amber-300/40"
                    : claimed
                      ? "border-emerald-400/30 bg-emerald-500/10"
                      : "border-white/10 bg-white/5",
            ].join(" ")}
        >
            <span
                aria-hidden="true"
                className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-wide ${isToday ? "text-amber-200" : "text-slate-300"}`}
            >
                {large ? t("daily.day", { n: day }) : day}
            </span>
            <span
                className={`flex w-full flex-1 items-center justify-center rounded-xl bg-[radial-gradient(circle,rgba(255,255,255,0.22),rgba(255,255,255,0)_70%)] ${
                    claimed ? "opacity-60" : ""
                }`}
            >
                {icon ? (
                    <img
                        src={icon}
                        alt=""
                        decoding="async"
                        width={48}
                        height={48}
                        className={`${large ? "h-12 w-12" : "h-8 w-8"} object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]`}
                    />
                ) : (
                    <ChestIcon open={claimed} className={large ? "h-14 w-14" : "h-10 w-10"} />
                )}
            </span>
            <span aria-hidden="true" className={`text-[11px] font-extrabold ${isToday ? "text-amber-200" : "text-slate-200"}`}>
                +{rewardXp}
            </span>
            {claimed && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                </span>
            )}
            {status === "UPCOMING" && (
                <span className="absolute right-1 top-1 text-slate-400">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                </span>
            )}
        </li>
    );
}

export default function DailyLoginModal({ open, state, claiming, onClaim, onClose }: Props) {
    const { t } = useTranslation("game");
    const [reward, setReward] = useState<number | null>(null);
    const [error, setError] = useState(false);

    const claimedNow = reward !== null;
    const streak = state.login.streak;

    async function handleClaim() {
        setError(false);
        const gained = state.login.todayRewardXp;
        try {
            const next = await onClaim();
            if (next) setReward(gained);
        } catch {
            setError(true);
        }
    }

    return (
        <Modal
            open={open}
            title={t(claimedNow ? "daily.modal.claimedTitle" : "daily.modal.title")}
            onClose={onClose}
            size="lg"
            tone="dark"
            footer={
                claimedNow ? (
                    <Button variant="accent" onClick={onClose}>
                        {t("daily.modal.continue")}
                    </Button>
                ) : (
                    <>
                        <Button variant="ghost" className="text-slate-300 hover:bg-white/10" onClick={onClose}>
                            {t("daily.modal.later")}
                        </Button>
                        <Button variant="accent" loading={claiming} disabled={!state.login.canClaim} onClick={() => void handleClaim()}>
                            {t("daily.claim", { xp: state.login.todayRewardXp })}
                        </Button>
                    </>
                )
            }
        >
            <div className="relative">
                {claimedNow && <PetalBurst />}

                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                    <img
                        src={MASCOT}
                        alt=""
                        width={120}
                        height={148}
                        className="h-[148px] w-[120px] shrink-0 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
                    />
                    <div className="text-center sm:text-left">
                        <p className="text-lg font-extrabold text-white">{t("daily.modal.greeting")}</p>
                        <p className="mt-1 text-sm text-slate-300">{t("daily.loginSubtitle")}</p>
                        {claimedNow ? (
                            <p className="mt-3 inline-block animate-pop-in rounded-full bg-amber-400/20 px-4 py-1.5 text-xl font-black text-amber-200 ring-1 ring-amber-300/40">
                                {t("daily.modal.gained", { xp: reward })}
                            </p>
                        ) : (
                            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3 py-1 text-sm font-bold text-orange-300 ring-1 ring-orange-400/30">
                                {streak > 0 ? t("daily.streak", { count: streak }) : t("daily.noStreak")}
                            </p>
                        )}
                    </div>
                </div>

                <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-7">
                    {state.login.week.map((d) => (
                        <DayTile key={d.day} day={d.day} rewardXp={d.rewardXp} status={d.status} large />
                    ))}
                </ul>

                {claimedNow && (
                    <p role="status" className="mt-4 text-center text-sm text-slate-300">
                        {t("daily.modal.streakNow", { count: state.login.streak, next: (state.login.streak % 7) + 1 })}
                    </p>
                )}
                {error && (
                    <p role="alert" className="mt-4 text-center text-sm font-semibold text-red-300">
                        {t("daily.claimError")}
                    </p>
                )}
            </div>
        </Modal>
    );
}
