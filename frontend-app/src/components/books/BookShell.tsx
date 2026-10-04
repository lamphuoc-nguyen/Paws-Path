import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import { BOOK_SPRITES, bookSkin } from "../titles/bookSkin";

export const BOOK_INK = "text-[#4a3328]";

export type BookTab<K extends string> = { key: K; label: string; icon: string; count?: string };

type Props<K extends string> = {
    open: boolean;
    onClose: () => void;
    title: string;
    /** e.g. "12/41" next to the title. */
    counter?: string;
    tabs?: BookTab<K>[];
    activeTab?: K;
    onTab?: (key: K) => void;
    leftLabel: string;
    left: ReactNode;
    rightLabel: string;
    right: ReactNode;
    /** Phones show one page at a time: true shows the right page (with a back link). */
    showRight: boolean;
    onBack: () => void;
    backLabel: string;
    status?: ReactNode;
};

/**
 * Travel-book frame (book UI pack) shared by the advancement and discovery books: cover, banner
 * title, bookmark tabs, and a left/right page spread (one page at a time on phones).
 */
export default function BookShell<K extends string>({
    open,
    onClose,
    title,
    counter,
    tabs,
    activeTab,
    onTab,
    leftLabel,
    left,
    rightLabel,
    right,
    showRight,
    onBack,
    backLabel,
    status,
}: Props<K>) {
    const { t } = useTranslation("common");

    return (
        <Modal open={open} onClose={onClose} title={title} size="xl" tone="bare">
            <div className="relative flex max-h-[94dvh] flex-col [--book-px:2] sm:[--book-px:3]" style={bookSkin("cover")}>
                <div className={`mx-auto -mt-1 mb-2 flex min-h-[44px] items-center gap-2 px-4 ${BOOK_INK}`} style={bookSkin("banner")}>
                    <img src={BOOK_SPRITES.star} alt="" aria-hidden="true" className="h-4 w-4 [image-rendering:pixelated]" />
                    <p className="text-sm font-black uppercase tracking-widest sm:text-base">{title}</p>
                    {counter && <span className="text-xs font-extrabold tabular-nums">{counter}</span>}
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("close")}
                    className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                    style={bookSkin("slot")}
                >
                    <img src={BOOK_SPRITES.cross} alt="" aria-hidden="true" className="h-5 w-5 [image-rendering:pixelated] [filter:brightness(1.8)]" />
                </button>

                {tabs && tabs.length > 0 && (
                    <div role="tablist" aria-label={title} className="mb-1.5 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:justify-center">
                        {tabs.map((tab) => {
                            const active = tab.key === activeTab;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => onTab?.(tab.key)}
                                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 px-2 text-[11px] font-black uppercase tracking-wide sm:px-2.5 sm:text-xs ${BOOK_INK} transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                                        active ? "-translate-y-0.5" : "opacity-80 hover:opacity-100"
                                    }`}
                                    style={bookSkin(active ? "bannerSelected" : "banner")}
                                >
                                    <img src={tab.icon} alt="" aria-hidden="true" className="h-5 w-5 object-contain [image-rendering:pixelated]" />
                                    {tab.label}
                                    {tab.count && <span className="tabular-nums opacity-80">{tab.count}</span>}
                                </button>
                            );
                        })}
                    </div>
                )}

                {status}

                <div className="flex min-h-0 flex-1">
                    <section
                        aria-label={leftLabel}
                        className={`min-h-0 flex-1 overflow-auto ${BOOK_INK} ${showRight ? "hidden sm:block" : ""}`}
                        style={bookSkin("pageLeft")}
                    >
                        {left}
                    </section>
                    <section
                        aria-label={rightLabel}
                        aria-live="polite"
                        className={`min-h-0 flex-1 flex-col overflow-y-auto ${BOOK_INK} ${showRight ? "flex" : "hidden sm:flex"}`}
                        style={bookSkin("pageRight")}
                    >
                        <button
                            type="button"
                            onClick={onBack}
                            className="mb-1 inline-flex min-h-[40px] items-center gap-1 self-start text-xs font-extrabold uppercase sm:hidden"
                        >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            {backLabel}
                        </button>
                        {right}
                    </section>
                </div>
            </div>
        </Modal>
    );
}
