import { LacquerChestDisplay } from "./LanternDailyArt";

/** Vietnamese crimson-and-gold lacquer treasure chest for Day 7 and the quest-master bonus. */
export default function ChestIcon({
    open = false,
    claimable = false,
    className = "h-12 w-12",
}: {
    open?: boolean;
    claimable?: boolean;
    className?: string;
}) {
    return <LacquerChestDisplay open={open} claimable={claimable} className={className} />;
}
