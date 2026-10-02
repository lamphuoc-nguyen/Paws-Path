import type { ButtonHTMLAttributes, ReactNode } from "react";

import { playUiSound } from "../../../utils/uiSound";
import { roundButtonSrc } from "./uiSkin";
import type { GameColor } from "./uiSkin";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
    /** Required: icon-only buttons need an accessible name. */
    label: string;
    color?: GameColor;
    size?: number;
    children: ReactNode;
    sound?: boolean;
};

/** Round glossy pack button holding an icon (close, settings, back…). Position it via className (e.g. "absolute …"). */
export default function GameIconButton({
    label,
    color = "blue",
    size = 44,
    children,
    sound = true,
    className = "",
    onClick,
    disabled,
    type = "button",
    ...rest
}: Props) {
    const c: GameColor = disabled ? "grey" : color;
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
            className={`inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 enabled:hover:brightness-105 enabled:active:translate-y-0.5 disabled:cursor-not-allowed ${className}`}
            style={{
                width: size,
                height: size,
                backgroundImage: `url("${roundButtonSrc(c)}")`,
                backgroundSize: "100% 100%",
                color: c === "yellow" || c === "grey" || c === "green" ? "#2b2f45" : "#ffffff",
            }}
            {...rest}
        >
            <span className="-mt-1 [&>svg]:h-[45%] [&>svg]:w-[45%] flex h-full w-full items-center justify-center" aria-hidden="true">
                {children}
            </span>
        </button>
    );
}
