import type { ReactNode } from "react";

import SkinFrame from "./SkinFrame";
import { buttonPiece, ON_COLOR } from "./uiSkin";
import type { GameColor } from "./uiSkin";

type Props = {
    /** Optional coloured header strip (like the pack's sample windows). */
    title?: ReactNode;
    /** Extra content on the right of the header (chips, close button…). */
    headerExtra?: ReactNode;
    headerColor?: GameColor;
    className?: string;
    bodyClassName?: string;
    children: ReactNode;
    as?: "section" | "div" | "aside";
} & Record<string, unknown>;

/** Grey bevelled window from the UI pack, with an optional coloured title bar. */
export default function GamePanel({
    title,
    headerExtra,
    headerColor = "blue",
    className = "",
    bodyClassName = "",
    children,
    as = "section",
    ...rest
}: Props) {
    return (
        <SkinFrame skin="panel" as={as} className={`flex flex-col text-[#2b2f45] ${className}`} {...rest}>
            {title !== undefined && (
                <SkinFrame
                    skin={buttonPiece(headerColor, "rectangle", "depth_flat")}
                    className="-mx-0.5 -mt-0.5 mb-2 flex min-h-[40px] items-center justify-between gap-2 px-2"
                    style={{ color: ON_COLOR[headerColor] }}
                >
                    <div
                        className="min-w-0 truncate text-sm font-extrabold uppercase tracking-wide"
                        style={{ textShadow: headerColor === "blue" || headerColor === "red" ? "0 1px 0 rgba(0,0,0,0.3)" : undefined }}
                    >
                        {title}
                    </div>
                    {headerExtra}
                </SkinFrame>
            )}
            <div className={`min-h-0 flex-1 px-1 pb-1 ${bodyClassName}`}>{children}</div>
        </SkinFrame>
    );
}

/** White inset well for rows and info boxes inside a panel. */
export function GameWell({ children, className = "", as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" }) {
    return (
        <SkinFrame skin="field" as={as} className={`text-[#2b2f45] ${className}`}>
            {children}
        </SkinFrame>
    );
}
