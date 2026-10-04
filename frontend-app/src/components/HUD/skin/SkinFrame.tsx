import type { CSSProperties, ElementType, ReactNode } from "react";

import { UI_SKIN } from "./uiSkin";
import type { UiSkinName, UiSkinPiece } from "./uiSkin";

/** CSS that paints a UI-pack piece (by name or a piece object) as a 9-slice border image. */
// eslint-disable-next-line react-refresh/only-export-components
export function skinStyle(piece: UiSkinName | UiSkinPiece): CSSProperties {
    const { src, slice, scale, fill } = typeof piece === "string" ? UI_SKIN[piece] : piece;
    const [t, r, b, l] = slice;
    return {
        borderStyle: "solid",
        borderWidth: `${t * scale}px ${r * scale}px ${b * scale}px ${l * scale}px`,
        borderImageSource: `url("${src}")`,
        borderImageSlice: `${t} ${r} ${b} ${l}${fill ? " fill" : ""}`,
        borderImageRepeat: "stretch",
    };
}

type SkinFrameProps = {
    skin: UiSkinName | UiSkinPiece;
    as?: ElementType;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
} & Record<string, unknown>;

/** Box whose background/border is a 9-slice sprite from the HUD skin. */
export default function SkinFrame({ skin, as: Tag = "div", className = "", style, children, ...rest }: SkinFrameProps) {
    return (
        <Tag className={className} style={{ ...skinStyle(skin), ...style }} {...rest}>
            {children}
        </Tag>
    );
}
