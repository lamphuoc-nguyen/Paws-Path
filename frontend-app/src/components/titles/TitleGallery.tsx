import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import GameButton from "../HUD/skin/GameButton";
import { skinStyle } from "../HUD/skin/SkinFrame";
import { buttonPiece, UI_SPRITES } from "../HUD/skin/uiSkin";
import TitleBadge from "./TitleBadge";
import { isUnlocked, requirementProgress } from "./titleCatalog";
import type { PlayerStats, TitleDef } from "./titleCatalog";

const RARITY_STYLE: Record<TitleDef["rarity"], string> = {
    common: "text-[#0369a1]",
    rare: "text-[#047857]",
    epic: "text-[#6d28d9]",
    legendary: "text-[#b45309]",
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
        <Modal open={open} onClose={onClose} title={t("gallery")} size="lg" tone="game">
            <p className="mb-4 text-sm text-[#3b3f58]">{t("gallerySubtitle")}</p>
            {loadingStats && (
                <p role="status" className="mb-3 text-xs font-semibold text-[#3b3f58]">
                    {t("loadingStats")}
                </p>
            )}
            {statsError && (
                <p role="alert" className="mb-3 text-xs font-bold text-[#b45309]">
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
                            className="flex flex-col items-center gap-2 px-3 pb-2 pt-4 text-center"
                            style={skinStyle(equipped ? buttonPiece("yellow", "square", "border") : "field")}
                        >
                            <TitleBadge title={title} size="md" locked={!unlocked} />

                            <p className={`mt-1 text-[11px] font-bold uppercase tracking-wider ${RARITY_STYLE[title.rarity]}`}>
                                {t(`rarity.${title.rarity}`)}
                            </p>

                            <p className="flex items-center gap-1.5 text-sm font-semibold">
                                {unlocked ? (
                                    <span className="text-[#047857]">{t("unlocked")}</span>
                                ) : (
                                    <>
                                        <Lock className="h-3.5 w-3.5 text-[#6b7084]" aria-hidden="true" />
                                        <span className="text-[#3b3f58]">{t("locked")}</span>
                                        {req.type !== "default" && (
                                            <span className="tabular-nums text-[#0369a1]">
                                                {" · "}
                                                {t("progress", { current: Math.min(current, target), target })}
                                            </span>
                                        )}
                                    </>
                                )}
                            </p>
                            <p className="text-xs text-[#3b3f58]">{reqText}</p>

                            {unlocked &&
                                (equipped ? (
                                    <span className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 px-2 text-xs font-extrabold uppercase text-[#047857]">
                                        <img src={UI_SPRITES.checkGreen} alt="" aria-hidden="true" className="h-6 w-6" />
                                        {t("equipped")}
                                    </span>
                                ) : (
                                    <GameButton
                                        color="blue"
                                        size="sm"
                                        onClick={() => onEquip(title)}
                                        aria-label={`${t("equip")}: ${t(`names.${title.id}`)}`}
                                        className="mt-1 min-w-[110px]"
                                    >
                                        {t("equip")}
                                    </GameButton>
                                ))}
                        </li>
                    );
                })}
            </ul>
        </Modal>
    );
}
