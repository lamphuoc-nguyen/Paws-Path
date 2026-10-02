import { gameIconSrc } from "./gameIcons";
import type { GameIconName } from "./gameIcons";

/**
 * Decorative game icon (aria-hidden). Give the surrounding control or text the accessible
 * name; pass `label` only when the icon itself carries meaning with no text next to it.
 */
export default function GameIcon({
    name,
    size = 24,
    label,
    className = "",
}: {
    name: GameIconName;
    size?: number;
    label?: string;
    className?: string;
}) {
    return (
        <img
            src={gameIconSrc(name, size)}
            alt={label ?? ""}
            aria-hidden={label ? undefined : true}
            role={label ? "img" : undefined}
            width={size}
            height={size}
            draggable={false}
            className={`inline-block shrink-0 select-none object-contain ${className}`}
            style={{ width: size, height: size }}
        />
    );
}
