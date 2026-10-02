import { useTranslation } from "react-i18next";

import GameIcon from "../skin/GameIcon";

/** One shield: full colour when held, faded grey when the slot is empty. */
function ShieldIcon({ filled }: { filled: boolean }) {
    return <GameIcon name="shield" size={26} className={filled ? "" : "opacity-40 grayscale"} />;
}

/** Streak shields held (filled) out of the cap; each one forgives a missed day. */
export default function StreakShields({ count, max, showLabel = false }: { count: number; max: number; showLabel?: boolean }) {
    const { t } = useTranslation("game");
    return (
        <span role="img" aria-label={t("daily.shields.aria", { count, max })} title={t("daily.shields.hint")} className="inline-flex items-center gap-1">
            {showLabel && <span className="mr-1 text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">{t("daily.shields.label")}</span>}
            {Array.from({ length: max }, (_, i) => (
                <ShieldIcon key={i} filled={i < count} />
            ))}
        </span>
    );
}
