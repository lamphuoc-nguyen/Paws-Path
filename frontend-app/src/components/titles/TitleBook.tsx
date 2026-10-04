import { useState } from "react";
import { ChevronLeft, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import { playSfx } from "../../utils/uiSound";
import TitleBadge from "./TitleBadge";
import { BOOK_SPRITES, SLOT_CURSOR_FRAMES, bookSkin } from "./bookSkin";
import { isUnlocked, requirementProgress } from "./titleCatalog";
import type { PlayerStats, TitleDef } from "./titleCatalog";

const INK = "text-[#4a3328]";
const RARITY_STARS: Record<TitleDef["rarity"], number> = { common: 1, rare: 2, epic: 3, legendary: 4 };
const RARITY_TEXT: Record<TitleDef["rarity"], string> = {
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

function Stars({ count, of = 4 }: { count: number; of?: number }) {
    return (
        <span aria-hidden="true" className="inline-flex gap-0.5">
            {Array.from({ length: of }, (_, i) => (
                <img key={i} src={i < count ? BOOK_SPRITES.star : BOOK_SPRITES.starEmpty} alt="" className="h-[11px] w-3 [image-rendering:pixelated]" />
            ))}
        </span>
    );
}

/**
 * Title collection as a travel book (book UI pack): the left page lists every title as a slot,
 * the right page previews the selected one with its VFX, requirement and progress. On phones the
 * pages are shown one at a time.
 */
export default function TitleBook({ open, onClose, titles, equippedId, stats, loadingStats, statsError, onEquip }: Props) {
    const { t } = useTranslation("titles");
    const [selectedId, setSelectedId] = useState(equippedId);
    const [showDetail, setShowDetail] = useState(false);

    const selected = titles.find((x) => x.id === selectedId) ?? titles[0];
    const unlockedCount = titles.filter((x) => isUnlocked(x, stats)).length;
    const selUnlocked = isUnlocked(selected, stats);
    const selEquipped = selected.id === equippedId;
    const { current, target } = requirementProgress(selected.requirement, stats);
    const req = selected.requirement;
    const reqText = req.type === "default" ? t("req.default") : t(`req.${req.type}`, { value: req.value });
    const percent = Math.min(100, (current / Math.max(1, target)) * 100);

    function close() {
        playSfx("bookClose", 0.4);
        setShowDetail(false);
        onClose();
    }

    return (
        <Modal open={open} onClose={close} title={t("book.title")} size="xl" tone="bare">
            <div className="relative flex max-h-[94dvh] flex-col [--book-px:2] sm:[--book-px:3]" style={bookSkin("cover")}>
                {/* Banner + close */}
                <div className={`mx-auto -mt-1 mb-2 flex min-h-[44px] items-center gap-2 px-4 ${INK}`} style={bookSkin("banner")}>
                    <img src={BOOK_SPRITES.star} alt="" aria-hidden="true" className="h-4 w-4 [image-rendering:pixelated]" />
                    <p className="text-sm font-black uppercase tracking-widest sm:text-base">{t("book.title")}</p>
                    <span className="text-xs font-extrabold tabular-nums">{t("book.collected", { count: unlockedCount, total: titles.length })}</span>
                </div>
                <button
                    type="button"
                    onClick={close}
                    aria-label={t("close", { ns: "common" })}
                    className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                    style={bookSkin("slot")}
                >
                    <img src={BOOK_SPRITES.cross} alt="" aria-hidden="true" className="h-5 w-5 [image-rendering:pixelated] [filter:brightness(1.8)]" />
                </button>

                {(loadingStats || statsError) && (
                    <p role={statsError ? "alert" : "status"} className="mb-1 text-center text-xs font-bold text-[#ffd7a0]">
                        {statsError ? t("statsError") : t("loadingStats")}
                    </p>
                )}

                <div className="flex min-h-0 flex-1 gap-0">
                    {/* Left page: the collection */}
                    <section
                        aria-label={t("book.collection")}
                        className={`min-h-0 flex-1 overflow-y-auto ${INK} ${showDetail ? "hidden sm:block" : ""}`}
                        style={bookSkin("pageLeft")}
                    >
                        <h3 className="mb-2 text-xs font-black uppercase tracking-widest">{t("book.collection")}</h3>
                        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {titles.map((title) => {
                                const unlocked = isUnlocked(title, stats);
                                const isSel = title.id === selected.id;
                                return (
                                    <li key={title.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                playSfx("pageTurn", 0.35);
                                                setSelectedId(title.id);
                                                setShowDetail(true);
                                            }}
                                            aria-pressed={isSel}
                                            aria-label={`${t(`names.${title.id}`)}, ${t(`rarity.${title.rarity}`)}, ${unlocked ? t("unlocked") : t("locked")}${
                                                title.id === equippedId ? `, ${t("equipped")}` : ""
                                            }`}
                                            className={`relative flex aspect-square w-full items-center justify-center transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309] ${
                                                isSel ? "-translate-y-0.5" : "hover:-translate-y-0.5"
                                            }`}
                                            style={bookSkin(isSel ? "slotSelected" : unlocked ? "slot" : "slotLocked")}
                                        >
                                            <img
                                                src={title.emblem}
                                                alt=""
                                                aria-hidden="true"
                                                className={`h-full max-h-12 w-full object-contain ${unlocked ? "drop-shadow-[0_2px_0_rgba(0,0,0,0.4)]" : "opacity-40 grayscale"}`}
                                            />
                                            {!unlocked && <Lock className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 text-[#4a3328]" aria-hidden="true" />}
                                            {isSel && (
                                                <img
                                                    src={SLOT_CURSOR_FRAMES[0]}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] max-w-none motion-safe:animate-pulse [image-rendering:pixelated]"
                                                />
                                            )}
                                            {title.id === equippedId && (
                                                <img
                                                    src={BOOK_SPRITES.marker}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className="absolute -right-2 -top-2 h-4 w-5 rotate-12 [image-rendering:pixelated]"
                                                />
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    {/* Right page: the selected title */}
                    <section
                        aria-label={t(`names.${selected.id}`)}
                        aria-live="polite"
                        className={`min-h-0 flex-1 flex-col overflow-y-auto ${INK} ${showDetail ? "flex" : "hidden sm:flex"}`}
                        style={bookSkin("pageRight")}
                    >
                        <button
                            type="button"
                            onClick={() => setShowDetail(false)}
                            className="mb-1 inline-flex min-h-[40px] items-center gap-1 self-start text-xs font-extrabold uppercase sm:hidden"
                        >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            {t("book.back")}
                        </button>

                        <div className="flex items-center justify-between gap-2">
                            <p className={`text-xs font-black uppercase tracking-widest ${RARITY_TEXT[selected.rarity]}`}>{t(`rarity.${selected.rarity}`)}</p>
                            <Stars count={RARITY_STARS[selected.rarity]} />
                        </div>

                        {/* Stage: the badge with its VFX */}
                        <div
                            className="relative my-3 flex min-h-[132px] items-center justify-center overflow-hidden rounded-sm"
                            style={{ background: `radial-gradient(circle at 50% 55%, ${selected.theme.glow}, transparent 70%)` }}
                        >
                            {/* Always preview the full effect: seeing it is the goal for locked titles. */}
                            <div className="scale-105 sm:scale-150">
                                <TitleBadge title={selected} size="lg" />
                            </div>
                            {!selUnlocked && (
                                <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 bg-[#4a3328] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#ffd7a0]">
                                    <Lock className="h-3 w-3" aria-hidden="true" />
                                    {t("book.preview")}
                                </span>
                            )}
                        </div>

                        {selected.aura && <p className="mb-2 text-center text-xs font-bold">{t("book.vfx", { name: t(`auras.${selected.aura}`) })}</p>}

                        <img src={BOOK_SPRITES.line} alt="" aria-hidden="true" className="mb-2 h-[4px] w-full [image-rendering:pixelated]" />

                        <p className="text-sm font-extrabold">{reqText}</p>
                        {req.type !== "default" && (
                            <div className="mt-1.5 flex items-center gap-2">
                                <div
                                    role="progressbar"
                                    aria-label={reqText}
                                    aria-valuemin={0}
                                    aria-valuemax={target}
                                    aria-valuenow={Math.min(current, target)}
                                    className="h-3 flex-1 overflow-hidden border-2 border-[#4a3328] bg-[#f5c98a]"
                                >
                                    <div className="h-full bg-[#e07b39] transition-[width] duration-700" style={{ width: `${percent}%` }} />
                                </div>
                                <span className="text-xs font-black tabular-nums">{t("progress", { current: Math.min(current, target), target })}</span>
                            </div>
                        )}

                        <div className="mt-auto flex justify-center pt-4">
                            {selEquipped ? (
                                <p className="inline-flex min-h-[44px] items-center gap-2 text-sm font-black uppercase text-[#047857]">
                                    <img src={BOOK_SPRITES.tick} alt="" aria-hidden="true" className="h-4 w-5 [image-rendering:pixelated]" />
                                    {t("equipped")}
                                </p>
                            ) : selUnlocked ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        playSfx("equip");
                                        onEquip(selected);
                                    }}
                                    aria-label={`${t("equip")}: ${t(`names.${selected.id}`)}`}
                                    className="min-h-[44px] min-w-[150px] px-4 text-sm font-black uppercase tracking-wide text-[#4a3328] transition hover:brightness-105 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309]"
                                    style={bookSkin("bannerSelected")}
                                >
                                    {t("equip")}
                                </button>
                            ) : (
                                <p className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold">
                                    <Lock className="h-4 w-4" aria-hidden="true" />
                                    {t("locked")}
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </Modal>
    );
}
