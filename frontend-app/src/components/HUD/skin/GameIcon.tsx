import { useId } from "react";
import { gameIconSrc } from "./gameIcons";
import type { GameIconName } from "./gameIcons";

/**
 * Handcrafted Brushed-Brass & Emerald-Enamel Explorer Check Medallion SVG.
 * Replaces the low-res grey demo checkbox PNG everywhere `GameIcon name="checked"` is used.
 */
function BrassCheckBadge({
    size,
    label,
    className,
}: {
    size: number;
    label?: string;
    className: string;
}) {
    const uid = useId().replace(/:/g, "");
    const rimId = `gi-chk-rim-${uid}`;
    const gemId = `gi-chk-gem-${uid}`;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 28 28"
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={`inline-block shrink-0 select-none ${className}`}
            style={{ width: size, height: size }}
        >
            <defs>
                <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff7c2" />
                    <stop offset="48%" stopColor="#e0a22e" />
                    <stop offset="100%" stopColor="#7a460b" />
                </linearGradient>
                <radialGradient id={gemId} cx="36%" cy="28%" r="72%">
                    <stop offset="0%" stopColor="#4ade80" />
                    <stop offset="55%" stopColor="#16a34a" />
                    <stop offset="100%" stopColor="#065f46" />
                </radialGradient>
            </defs>
            {/* Outer beveled brass medallion bezel */}
            <circle cx="14" cy="14" r="12.6" fill={`url(#${rimId})`} stroke="#452104" strokeWidth="1.2" />
            {/* Inner emerald enamel jewel */}
            <circle cx="14" cy="14" r="9.8" fill={`url(#${gemId})`} stroke="#fef08a" strokeWidth="0.9" />
            {/* Subtle curved glass sheen */}
            <path d="M7.5 11.2 A7.6 7.6 0 0 1 20.5 11.2 Q14 13.6 7.5 11.2 Z" fill="#ffffff" opacity="0.24" />
            {/* Engraved shadow + crisp ivory checkmark */}
            <path
                d="M9.4 14.8 L12.7 18.1 L19.1 11.1"
                fill="none"
                stroke="#053b26"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0 1)"
                opacity="0.55"
            />
            <path
                d="M9.4 14.8 L12.7 18.1 L19.1 11.1"
                fill="none"
                stroke="#fffef6"
                strokeWidth="2.9"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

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
    if (name === "checked") {
        return <BrassCheckBadge size={size} label={label} className={className} />;
    }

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
