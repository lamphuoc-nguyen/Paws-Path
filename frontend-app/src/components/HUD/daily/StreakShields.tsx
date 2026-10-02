import { useTranslation } from "react-i18next";

function ShieldIcon({ filled }: { filled: boolean }) {
    return (
        <svg viewBox="0 0 24 28" width="22" height="26" aria-hidden="true">
            <path
                d="M12 1.5 L22 5 V13 C22 19.5 17.5 24 12 26.5 C6.5 24 2 19.5 2 13 V5 Z"
                fill={filled ? "#3b82f6" : "#e3e5ee"}
                stroke={filled ? "#1e3a8a" : "#9aa0b5"}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeDasharray={filled ? undefined : "3 2"}
            />
            {filled && <path d="M12 5 L18.5 7.5 V13 C18.5 17.5 15.5 20.7 12 22.5 Z" fill="#93c5fd" />}
        </svg>
    );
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
