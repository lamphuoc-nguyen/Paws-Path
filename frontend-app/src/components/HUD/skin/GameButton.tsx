import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";

import { playUiSound } from "../../../utils/uiSound";
import { skinStyle } from "./SkinFrame";
import { buttonPiece, ON_COLOR } from "./uiSkin";
import type { GameColor } from "./uiSkin";

type Size = "sm" | "md" | "lg";

const SIZE: Record<Size, string> = {
    sm: "min-h-[40px] px-2 text-xs",
    md: "min-h-[48px] px-3 text-sm",
    lg: "min-h-[60px] px-5 text-lg tracking-widest",
};

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
    color?: GameColor;
    size?: Size;
    shape?: "rectangle" | "square";
    loading?: boolean;
    icon?: ReactNode;
    /** Play the pack's click sound (default true). */
    sound?: boolean;
};

/**
 * Glossy bevelled button from the Kenney UI pack. Presses down 2px on :active.
 * Disabled buttons switch to the grey piece so the state reads at a glance.
 */
export default function GameButton({
    color = "blue",
    size = "md",
    shape = "rectangle",
    loading = false,
    disabled,
    icon,
    sound = true,
    className = "",
    style,
    children,
    onClick,
    type = "button",
    ...rest
}: Props) {
    const inactive = disabled || loading;
    const c: GameColor = inactive ? "grey" : color;
    const css: CSSProperties = {
        ...skinStyle(buttonPiece(c, shape)),
        color: ON_COLOR[c],
        textShadow: c === "blue" || c === "red" ? "0 1px 0 rgba(0,0,0,0.35)" : undefined,
        ...style,
    };

    return (
        <button
            type={type}
            disabled={inactive}
            aria-busy={loading || undefined}
            onClick={(e) => {
                if (sound) playUiSound("click");
                onClick?.(e);
            }}
            className={`inline-flex select-none items-center justify-center gap-2 font-extrabold uppercase leading-none transition-[transform,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:brightness-95 disabled:cursor-not-allowed ${
                inactive ? "opacity-80" : ""
            } ${SIZE[size]} ${className}`}
            style={css}
            {...rest}
        >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
            {children}
        </button>
    );
}
