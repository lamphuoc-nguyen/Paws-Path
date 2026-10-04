import GameIcon from "../HUD/skin/GameIcon";
import type { GameIconName } from "../HUD/skin/gameIcons";

const TIER_ICON: Record<number, GameIconName> = { 1: "medalBronze", 2: "medalSilver", 3: "medalGold" };

/** Mastery medal (tier 1 bronze, 2 silver, 3 gold); greyed out until earned. Decorative. */
export default function Medal({ tier, earned, size = 40 }: { tier: number; earned: boolean; size?: number }) {
    return <GameIcon name={TIER_ICON[tier] ?? "medalGold"} size={size} className={earned ? "" : "opacity-45 grayscale"} />;
}
