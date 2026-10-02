import { Check, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import TitleBadge from "./TitleBadge";
import { isUnlocked, requirementProgress } from "./titleCatalog";
import type { PlayerStats, TitleDef } from "./titleCatalog";

const RARITY_STYLE: Record<TitleDef["rarity"], string> = {
    common: "text-sky-300",
    rare: "text-emerald-300",
    epic: "text-violet-300",
    legendary: "text-amber-300",
};

type Props = {
    open: boolean;
    onClose: () => void;
    titles: TitleDef[];
    equippedId: string;
    stats: PlayerStats;
    loadingStats: boolean;
    statsError: boolean;
    onEquip: (title: TitleDef) => void;
};

export default function TitleGallery({ open, onClose, titles, equippedId, stats, loadingStats, statsError, onEquip }: Props) {
    const { t } = useTranslation("titles");

    return (
        <Modal open={open} onClose={onClose} title={t("gallery")} size="lg" tone="dark">
            <p className="mb-4 text-sm text-slate-300">{t("gallerySubtitle")}</p>
            {loadingStats && (
                <p role="status" className="mb-3 text-xs text-slate-400">
                    {t("loadingStats")}
                </p>
            )}
            {statsError && (
                <p role="alert" className="mb-3 text-xs font-semibold text-amber-300">
                    {t("statsError")}
                </p>
            )}

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {titles.map((title) => {
                    const unlocked = isUnlocked(title, stats);
                    const equipped = title.id === equippedId;
                    const { current, target } = requirementProgress(title.requirement, stats);
                    const req = title.requirement;
                    const reqText = req.type === "default" ? t("req.default") : t(`req.${req.type}`, { value: req.value });

                    return (
                        <li
                            key={title.id}
                            className={`flex flex-col items-center gap-2 rounded-2xl border px-4 pb-4 pt-5 text-center ${
                                equipped ? "border-amber-300/60 bg-amber-400/10" : "border-white/10 bg-white/[0.04]"
                            }`}
                        >
                            <TitleBadge title={title} size="md" locked={!unlocked} />

                            <p className={`mt-1 text-[11px] font-bold uppercase tracking-wider ${RARITY_STYLE[title.rarity]}`}>
                                {t(`rarity.${title.rarity}`)}
                            </p>

                            <p className="flex items-center gap-1.5 text-sm font-semibold">
                                {unlocked ? (
                                    <span className="text-cyan-300">{t("unlocked")}</span>
                                ) : (
                                    <>
                                        <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                        <span className="text-slate-300">{t("locked")}</span>
                                        {req.type !== "default" && (
                                            <span className="text-cyan-300">
                                                {" · "}
                                                {t("progress", { current: Math.min(current, target), target })}
                                            </span>
                                        )}
                                    </>
                                )}
                            </p>
                            <p className="text-xs text-slate-400">{reqText}</p>

                            {unlocked &&
                                (equipped ? (
                                    <span className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-400/15 px-4 text-xs font-extrabold text-amber-200">
                                        <Check className="h-4 w-4" aria-hidden="true" />
                                        {t("equipped")}
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => onEquip(title)}
                                        aria-label={`${t("equip")}: ${t(`names.${title.id}`)}`}
                                        className="mt-1 min-h-[44px] rounded-xl bg-amber-400 px-5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                                    >
                                        {t("equip")}
                                    </button>
                                ))}
                        </li>
                    );
                })}
            </ul>
        </Modal>
    );
}
