/** Bronze, silver, gold: [face, rim, ribbon]. */
const MEDAL_COLORS: Record<number, [string, string, string]> = {
    1: ["#e3a36b", "#8a4b1c", "#b91c1c"],
    2: ["#e5e9f0", "#6b7280", "#1d4ed8"],
    3: ["#ffd54a", "#a16207", "#047857"],
};

/** Mastery medal (tier 1 bronze, 2 silver, 3 gold); grey outline until earned. Decorative. */
export default function Medal({ tier, earned, size = 40 }: { tier: number; earned: boolean; size?: number }) {
    const [face, rim, ribbon] = earned ? MEDAL_COLORS[tier] : ["#e3e5ee", "#9aa0b5", "#c4c8d4"];
    return (
        <svg viewBox="0 0 40 48" width={size} height={size * 1.2} aria-hidden="true">
            <path d="M12 0 H20 L16 18 H8 Z" fill={ribbon} />
            <path d="M28 0 H20 L24 18 H32 Z" fill={ribbon} opacity="0.85" />
            <circle cx="20" cy="30" r="15" fill={face} stroke={rim} strokeWidth="3" />
            <circle cx="20" cy="30" r="10" fill="none" stroke={rim} strokeWidth="1.5" opacity="0.6" />
            <text x="20" y="35" textAnchor="middle" fontSize="13" fontWeight="900" fill={rim}>
                {tier}
            </text>
        </svg>
    );
}
