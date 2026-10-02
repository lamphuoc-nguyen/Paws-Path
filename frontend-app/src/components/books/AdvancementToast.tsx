import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Advancement } from "../../services/booksApi";
import { playSfx } from "../../utils/uiSound";
import { bookSkin } from "../titles/bookSkin";
import { advancementIcon } from "./advancementIcons";
import GameIcon from "../HUD/skin/GameIcon";

/**
 * "Advancement made!" pop-ups (top right), shown one after another. `queue` holds advancements
 * not shown yet; `onShown` removes the first one when its toast finishes.
 */
export default function AdvancementToast({
    queue,
    onShown,
    onOpen,
    muted = false,
}: {
    queue: Advancement[];
    onShown: () => void;
    onOpen: () => void;
    /** "Achievement pop-ups" off (Settings → Game): drain the queue silently. */
    muted?: boolean;
}) {
    const { t } = useTranslation("books");
    const current = queue[0];
    const [leaving, setLeaving] = useState(false);

    useEffect(() => {
        if (!current) return;
        if (muted) {
            onShown();
            return;
        }
        playSfx(current.frame === "CHALLENGE" ? "levelUp" : "correct", 0.5);
        const leave = window.setTimeout(() => setLeaving(true), 4200);
        const done = window.setTimeout(() => {
            setLeaving(false);
            onShown();
        }, 4600);
        return () => {
            window.clearTimeout(leave);
            window.clearTimeout(done);
        };
    }, [current, onShown, muted]);

    return (
        <div className="pointer-events-none fixed right-3 top-20 z-[110] sm:right-20 sm:top-4" role="status" aria-live="polite">
            {current && !muted && (
                <button
                    key={current.code}
                    type="button"
                    onClick={onOpen}
                    className={`pointer-events-auto flex w-72 items-center gap-3 px-3 py-2 text-left text-[#4a3328] [--book-px:2] transition duration-300 motion-safe:animate-pop-in ${
                        leaving ? "translate-x-4 opacity-0" : ""
                    }`}
                    style={bookSkin("popup")}
                >
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center p-1" style={bookSkin("slot")}>
                        <img src={advancementIcon(current.code)} alt="" aria-hidden="true" className="h-full w-full object-contain" />
                        {current.frame === "CHALLENGE" && <GameIcon name="trophy" size={20} className="absolute -right-2 -top-2" />}
                    </span>
                    <span className="min-w-0">
                        <span className={`block text-[11px] font-black uppercase tracking-widest ${current.frame === "CHALLENGE" ? "text-[#7c3aed]" : "text-[#b45309]"}`}>
                            {current.frame === "CHALLENGE" ? t("toast.challenge") : t("toast.made")}
                        </span>
                        <span className="block truncate text-sm font-black">{t(`advancements.items.${current.code}.name`)}</span>
                    </span>
                </button>
            )}
        </div>
    );
}
