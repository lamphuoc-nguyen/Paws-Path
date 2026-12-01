import { useState } from "react";
import { useTranslation } from "react-i18next";

import { playSfx } from "../../../utils/uiSound";
import { LANTERN_ASSETS } from "./dailyAssets";
import { JadeAmuletPendant, LanternFireflyBurst } from "./LanternDailyArt";

/** Hanging Jade Guardian Amulet rack: holds up to `max` streak shields; tapping gives a jade pulse. */
export default function StreakShields({
    count,
    max,
    showLabel = false,
    compact = false,
}: {
    count: number;
    max: number;
    showLabel?: boolean;
    compact?: boolean;
}) {
    const { t } = useTranslation("game");
    const [pulseKey, setPulseKey] = useState(0);

    function handlePoke() {
        playSfx("shield", 0.25);
        setPulseKey((k) => k + 1);
    }

    if (compact || !showLabel) {
        return (
            <button
                type="button"
                onClick={handlePoke}
                aria-label={t("daily.shields.aria", { count, max })}
                title={t("daily.shields.hint")}
                className="dl-jade-rack relative inline-flex items-center gap-1.5 px-2.5 py-1 text-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
            >
                <LanternFireflyBurst burstKey={pulseKey} />
                {showLabel && (
                    <span className="mr-0.5 text-xs font-extrabold uppercase tracking-wide text-[#fde68a]">
                        {t("daily.shields.label")}
                    </span>
                )}
                {Array.from({ length: max }, (_, i) => (
                    <JadeAmuletPendant key={i} filled={i < count} />
                ))}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={handlePoke}
            aria-label={t("daily.shields.aria", { count, max })}
            title={t("daily.shields.hint")}
            className="dl-jade-rack group relative flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
            <LanternFireflyBurst burstKey={pulseKey} />
            <div className="flex min-w-0 items-center gap-2.5">
                <div
                    className={`h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#e2a838] bg-[#161b38] shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105 ${
                        count > 0 ? "dl-anim-jade" : "opacity-85"
                    }`}
                >
                    <img
                        src={LANTERN_ASSETS.amulet}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-full w-full scale-105 object-cover"
                    />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-extrabold uppercase leading-snug tracking-wide text-[#fde68a]">
                        {t("daily.shields.label")}
                    </div>
                    <div className="truncate text-xs text-[#c7d2fe]">{t("daily.shields.shortHint")}</div>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                {Array.from({ length: max }, (_, i) => (
                    <JadeAmuletPendant key={i} filled={i < count} />
                ))}
            </div>
        </button>
    );
}
