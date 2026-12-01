import { Award, CheckCircle2, Loader2, Lock, RotateCcw, Sparkles, Trophy, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import type { MasteryState, MasteryTrack, MasteryTrackCode } from "../../services/masteryApi";
import { playUiSound } from "../../utils/uiSound";
import { TrackDisciplineCrest, TrophyCabinetFrame, TrophyMedalArt } from "./MasteryCabinetArt";
import "./masteryCabinet.css";

const TRACK_BAR_GRADIENT: Record<MasteryTrackCode, string> = {
    EXPLORER: "linear-gradient(90deg, #0d9488 0%, #14b8a6 52%, #5eead4 100%)",
    PROVINCES: "linear-gradient(90deg, #e11d48 0%, #f43f5e 55%, #fda4af 100%)",
    RESEARCHER: "linear-gradient(90deg, #2563eb 0%, #38bdf8 55%, #7dd3fc 100%)",
    DEDICATED: "linear-gradient(90deg, #d97706 0%, #f59e0b 55%, #fde047 100%)",
};

const TIER_DOT_COLOR: Record<number, string> = {
    1: "linear-gradient(135deg, #fed7aa, #d97706 58%, #9a3412)",
    2: "linear-gradient(135deg, #ffffff, #cbd5e1 58%, #475569)",
    3: "linear-gradient(135deg, #fef9c3, #facc15 58%, #a16207)",
};

type Props = {
    open: boolean;
    onClose: () => void;
    state: MasteryState | null;
    error: boolean;
    onRetry: () => void;
    claiming: string | null;
    onClaim: (track: MasteryTrackCode, tier: number) => void;
};

function TrackCard({
    track,
    claiming,
    onClaim,
}: {
    track: MasteryTrack;
    claiming: string | null;
    onClaim: Props["onClaim"];
}) {
    const { t } = useTranslation("mastery");
    const next = track.tiers.find((x) => !x.reached);
    const prevTarget = next ? (track.tiers[next.tier - 2]?.target ?? 0) : 0;
    const rawPercent = next
        ? ((track.value - prevTarget) / Math.max(1, next.target - prevTarget)) * 100
        : 100;
    const percent = Math.max(0, Math.min(100, rawPercent));
    const name = t(`tracks.${track.code}.name`);
    const isMaxed = !next;

    return (
        <li className="ms-track-card">
            <div className="flex items-start gap-3">
                <TrackDisciplineCrest code={track.code} />
                <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="font-display text-[15px] font-black leading-snug text-[var(--ms-ink)]">
                        {name}
                    </h3>
                    <p className="text-xs font-semibold leading-snug text-[var(--ms-ink-muted)]">
                        {t(`tracks.${track.code}.desc`)}
                    </p>
                </div>
                <span
                    className={`ms-progress-pill shrink-0 ${
                        isMaxed ? "border-[#d99a2b] bg-[#fef3c7]/90 text-[#78350f]" : ""
                    }`}
                >
                    {isMaxed && <Trophy className="h-3.5 w-3.5 shrink-0 text-[#b45309]" aria-hidden="true" />}
                    {next ? t("progress", { value: track.value, target: next.target }) : t("maxed")}
                </span>
            </div>

            <div
                role="progressbar"
                aria-label={name}
                aria-valuemin={prevTarget}
                aria-valuemax={next?.target ?? track.value}
                aria-valuenow={Math.min(track.value, next?.target ?? track.value)}
                className="ms-bar-track"
            >
                <div
                    className="ms-bar-fill"
                    style={{
                        width: `${percent}%`,
                        background: TRACK_BAR_GRADIENT[track.code],
                    }}
                />
                {/* Calibrated brass tick markers */}
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/3 w-px bg-white/25"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-2/3 w-px bg-white/25"
                />
            </div>

            <ul className="grid grid-cols-3 gap-2.5">
                {track.tiers.map((tier) => {
                    const tierName = t(`tiers.${tier.tier}`);
                    const key = `${track.code}#${tier.tier}`;
                    const isClaimable = tier.reached && !tier.claimed;
                    const isClaimingThis = claiming === key;

                    return (
                        <li
                            key={tier.tier}
                            className="ms-plinth"
                            data-earned={tier.reached ? "true" : "false"}
                            data-claimable={isClaimable ? "true" : "false"}
                        >
                            <TrophyMedalArt
                                tier={tier.tier}
                                earned={tier.reached}
                                claimable={isClaimable}
                                size={54}
                            />

                            <span className="text-xs font-black uppercase tracking-wide text-[var(--ms-ink)]">
                                {tierName} · {tier.target}
                            </span>

                            <div className="flex min-h-[36px] items-center justify-center">
                                {tier.claimed ? (
                                    <span className="ms-claimed-pill">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        {t("claimed")}
                                    </span>
                                ) : tier.reached ? (
                                    <button
                                        type="button"
                                        disabled={claiming !== null}
                                        onClick={() => {
                                            playUiSound("click");
                                            onClaim(track.code, tier.tier);
                                        }}
                                        aria-label={t("claimAria", {
                                            tier: tierName,
                                            track: name,
                                            xp: tier.rewardXp,
                                        })}
                                        className="ms-claim-btn cursor-pointer disabled:cursor-wait disabled:opacity-75"
                                    >
                                        {isClaimingThis ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
                                        ) : (
                                            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        )}
                                        <span>{t("claim", { xp: tier.rewardXp })}</span>
                                    </button>
                                ) : (
                                    <span className="ms-locked-pill">
                                        <Lock className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                                        {t("locked")}
                                    </span>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </li>
    );
}

/**
 * Inner Royal Explorer's Trophy & Medal Cabinet body (exported for clean standalone previews).
 */
export function MasteryCabinetContent({
    onClose,
    state,
    error,
    onRetry,
    claiming,
    onClaim,
}: Omit<Props, "open">) {
    const { t } = useTranslation("mastery");

    const tracks = state?.tracks ?? [];
    const totalMedals = tracks.reduce((sum, tr) => sum + tr.tiers.length, 0);
    const earnedMedals = tracks.reduce(
        (sum, tr) => sum + tr.tiers.filter((tier) => tier.reached).length,
        0,
    );
    const claimableCount = tracks.reduce(
        (sum, tr) => sum + tr.tiers.filter((tier) => tier.reached && !tier.claimed).length,
        0,
    );
    const tierCounts = [1, 2, 3].map((tierNum) => ({
        tierNum,
        label: t(`tiers.${tierNum}`),
        earned: tracks.filter((tr) => tr.tiers.some((x) => x.tier === tierNum && x.reached)).length,
        total: tracks.length,
    }));

    return (
        <div className="ms-root w-full">
            <div className="ms-cabinet">
                <TrophyCabinetFrame />

                {/* ── Cabinet Header ───────────────────────────────────────── */}
                <div className="relative z-10 mb-3 flex items-center justify-between gap-3">
                    <div className="ms-nameplate">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10">
                            <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </span>
                        <h2 className="font-display text-[17px] font-black uppercase tracking-wide leading-tight">
                            {t("title")}
                        </h2>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {state && totalMedals > 0 && (
                            <div className="ms-progress-pill" aria-label={t("progress", { value: earnedMedals, target: totalMedals })}>
                                <Award className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                                <span>{t("progress", { value: earnedMedals, target: totalMedals })}</span>
                                {claimableCount > 0 && (
                                    <span
                                        className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-black text-white shadow-sm"
                                        title={t("openAriaClaimable", { count: claimableCount })}
                                    >
                                        +{claimableCount}
                                    </span>
                                )}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                playUiSound("click");
                                onClose();
                            }}
                            aria-label={t("close", { ns: "common" })}
                            className="ms-close-btn cursor-pointer"
                        >
                            <X className="h-5 w-5 stroke-[2.75]" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* ── Subtitle & Tier Tally Strip ──────────────────────────── */}
                <div className="relative z-10 mb-3 ms-summary-bar">
                    <p className="text-sm font-semibold leading-snug text-[var(--ms-ink-muted)]">
                        {t("subtitle")}
                    </p>
                    {state && tracks.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            {tierCounts.map((tc) => (
                                <span
                                    key={tc.tierNum}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-card-border)] bg-white/75 px-2.5 py-0.5 text-xs font-extrabold text-[var(--ms-ink)]"
                                >
                                    <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                                        style={{ background: TIER_DOT_COLOR[tc.tierNum] }}
                                        aria-hidden="true"
                                    />
                                    <span>{tc.label}</span>
                                    <span className="tabular-nums opacity-80">
                                        {tc.earned}/{tc.total}
                                    </span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Scrollable Trophy Shelves ────────────────────────────── */}
                <div className="scroll-slim relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
                    {!state && !error && (
                        <div
                            role="status"
                            className="flex items-center justify-center gap-2.5 rounded-2xl border border-[var(--ms-card-border)] bg-white/70 px-4 py-8 text-sm font-bold text-[var(--ms-ink-muted)]"
                        >
                            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                            <span>{t("loading")}</span>
                        </div>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/50 bg-red-50/90 px-4 py-3"
                        >
                            <p className="text-sm font-bold text-[#991b1b]">{t("error")}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    playUiSound("click");
                                    onRetry();
                                }}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1d4ed8] bg-gradient-to-b from-[#60a5fa] to-[#2563eb] px-3.5 py-1.5 text-xs font-black text-white shadow-sm transition hover:brightness-105"
                            >
                                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{t("retry", { ns: "common" })}</span>
                            </button>
                        </div>
                    )}

                    {state && (
                        <ul className="flex flex-col gap-3 pb-1">
                            {state.tracks.map((track) => (
                                <TrackCard
                                    key={track.code}
                                    track={track}
                                    claiming={claiming}
                                    onClaim={onClaim}
                                />
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function MasteryPanel({ open, onClose, state, error, onRetry, claiming, onClaim }: Props) {
    const { t } = useTranslation("mastery");
    return (
        <Modal open={open} onClose={onClose} title={t("title")} size="lg" tone="bare">
            <MasteryCabinetContent
                onClose={onClose}
                state={state}
                error={error}
                onRetry={onRetry}
                claiming={claiming}
                onClaim={onClaim}
            />
        </Modal>
    );
}
