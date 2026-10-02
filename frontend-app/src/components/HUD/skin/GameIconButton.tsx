import type { ButtonHTMLAttributes, ReactNode } from "react";

import { playUiSound } from "../../../utils/uiSound";
import { gameIconSrc } from "./gameIcons";
import type { GameIconName } from "./gameIcons";
import { ON_COLOR, roundButtonSrc } from "./uiSkin";
import type { GameColor } from "./uiSkin";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
    /** Required: icon-only buttons need an accessible name. */
    label: string;
    color?: GameColor;
    size?: number;
    /** Icon content on a round pack button. Omit when using `sprite`. */
    children?: ReactNode;
    /** Use a self-contained game icon (e.g. "close", "arrowLeft") as the whole button. */
    sprite?: GameIconName;
    sound?: boolean;
};

/** Round glossy pack button holding an icon (close, settings, back…). Position it via className (e.g. "absolute …"). */
export default function GameIconButton({
    label,
    color = "blue",
    size = 44,
    children,
    sprite,
    sound = true,
    className = "",
    onClick,
    disabled,
    type = "button",
    ...rest
}: Props) {
    const c: GameColor = disabled ? "grey" : color;

    if (sprite) {
        return (
            <button
                type={type}
                aria-label={label}
                title={label}
                disabled={disabled}
                onClick={(e) => {
                    if (sound) playUiSound("tap");
                    onClick?.(e);
                }}
                className={`inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-white enabled:hover:scale-105 enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:grayscale ${className}`}
                style={{ width: size, height: size }}
                {...rest}
            >
                <img src={gameIconSrc(sprite, size)} alt="" aria-hidden="true" draggable={false} className="h-full w-full object-contain" />
            </button>
        );
    }

    return (
        <button
            type={type}
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={(e) => {
                if (sound) playUiSound("tap");
                onClick?.(e);
            }}
            className={`inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-white enabled:hover:brightness-105 enabled:active:translate-y-0.5 disabled:cursor-not-allowed ${className}`}
            style={{
                width: size,
                height: size,
                backgroundImage: `url("${roundButtonSrc(c)}")`,
                backgroundSize: "100% 100%",
                color: ON_COLOR[c],
            }}
            {...rest}
        >
            <span className="-mt-1 [&>svg]:h-[45%] [&>svg]:w-[45%] flex h-full w-full items-center justify-center" aria-hidden="true">
                {children}
            </span>
        </button>
    );
}
