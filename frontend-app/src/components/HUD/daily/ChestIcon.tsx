import { gameIconSrc } from "../skin/gameIcons";

/** Treasure chest for the day-7 reward and the quest-master bonus; glows once opened. Decorative. */
export default function ChestIcon({ open = false, className = "" }: { open?: boolean; className?: string }) {
    return (
        <img
            src={gameIconSrc(open ? "chestOpen" : "chest", 56)}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`select-none object-contain ${open ? "drop-shadow-[0_0_6px_rgba(253,224,71,0.95)]" : ""} ${className}`}
        />
    );
}
