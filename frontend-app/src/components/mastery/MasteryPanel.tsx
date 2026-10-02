import { Flame, Globe2, Lock, Map as MapIcon, Microscope } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import GameButton from "../HUD/skin/GameButton";
import { GameWell } from "../HUD/skin/GamePanel";
import { UI_SPRITES } from "../HUD/skin/uiSkin";
import type { MasteryState, MasteryTrack, MasteryTrackCode } from "../../services/masteryApi";
import Medal from "./Medal";

const TRACK_ICON: Record<MasteryTrackCode, LucideIcon> = {
    EXPLORER: Globe2,
    PROVINCES: MapIcon,
    RESEARCHER: Microscope,
    DEDICATED: Flame,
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

function TrackCard({ track, claiming, onClaim }: { track: MasteryTrack; claiming: string | null; onClaim: Props["onClaim"] }) {
    const { t } = useTranslation("mastery");
    const Icon = TRACK_ICON[track.code];
    const next = track.tiers.find((x) => !x.reached);
    const prevTarget = next ? (track.tiers[next.tier - 2]?.target ?? 0) : 0;
    const percent = next ? Math.min(100, ((track.value - prevTarget) / (next.target - prevTarget)) * 100) : 100;
    const name = t(`tracks.${track.code}.name`);

    return (
        <GameWell as="li" className="flex flex-col gap-2 px-3 py-2.5">
            <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b4f8a] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-[#2b2f45]">{name}</h3>
                    <p className="text-xs text-[#4a4f68]">{t(`tracks.${track.code}.desc`)}</p>
                </div>
                <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#0b4f8a]">
                    {next ? t("progress", { value: track.value, target: next.target }) : t("maxed")}
                </span>
            </div>

            <div
                role="progressbar"
                aria-label={name}
                aria-valuemin={prevTarget}
                aria-valuemax={next?.target ?? track.value}
                aria-valuenow={Math.min(track.value, next?.target ?? track.value)}
                className="h-2.5 overflow-hidden rounded-full bg-[#d4d7e2]"
            >
                <div className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#22d3ee] transition-[width] duration-700" style={{ width: `${percent}%` }} />
            </div>

            <ul className="grid grid-cols-3 gap-2">
                {track.tiers.map((tier) => {
                    const tierName = t(`tiers.${tier.tier}`);
                    const key = `${track.code}#${tier.tier}`;
                    return (
                        <li key={tier.tier} className="flex flex-col items-center gap-1 text-center">
                            <Medal tier={tier.tier} earned={tier.reached} />
                            <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#2b2f45]">
                                {tierName} · {tier.target}
                            </span>
                            {tier.claimed ? (
                                <span className="inline-flex min-h-[40px] items-center gap-1 text-xs font-extrabold text-[#047857]">
                                    <img src={UI_SPRITES.checkGreen} alt="" aria-hidden="true" className="h-5 w-5" />
                                    {t("claimed")}
                                </span>
                            ) : tier.reached ? (
                                <GameButton
                                    size="sm"
                                    color="yellow"
                                    loading={claiming === key}
                                    disabled={claiming !== null && claiming !== key}
                                    onClick={() => onClaim(track.code, tier.tier)}
                                    aria-label={t("claimAria", { tier: tierName, track: name, xp: tier.rewardXp })}
                                    className="motion-safe:animate-pulse-slow"
                                >
                                    {t("claim", { xp: tier.rewardXp })}
                                </GameButton>
                            ) : (
                                <span className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-[#4a4f68]">
                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                    {t("locked")}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </GameWell>
    );
}

export default function MasteryPanel({ open, onClose, state, error, onRetry, claiming, onClaim }: Props) {
    const { t } = useTranslation("mastery");
    return (
        <Modal open={open} onClose={onClose} title={t("title")} size="lg" tone="game">
            <p className="mb-3 text-sm text-[#3b3f58]">{t("subtitle")}</p>
            {!state && !error && (
                <p role="status" className="text-sm font-semibold text-[#3b3f58]">
                    {t("loading")}
                </p>
            )}
            {error && (
                <div role="alert" className="mb-3 flex items-center gap-3">
                    <p className="text-sm font-bold text-[#b91c1c]">{t("error")}</p>
                    <GameButton size="sm" color="blue" onClick={onRetry}>
                        {t("retry", { ns: "common" })}
                    </GameButton>
                </div>
            )}
            {state && (
                <ul className="flex flex-col gap-3">
                    {state.tracks.map((track) => (
                        <TrackCard key={track.code} track={track} claiming={claiming} onClaim={onClaim} />
                    ))}
                </ul>
            )}
        </Modal>
    );
}
