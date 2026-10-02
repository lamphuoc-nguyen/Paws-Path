import type { CSSProperties, ElementType, ReactNode } from "react";

import { UI_SKIN } from "./uiSkin";
import type { UiSkinName } from "./uiSkin";

/** CSS that paints a UI-pack piece as a 9-slice border image on any element. */
// eslint-disable-next-line react-refresh/only-export-components
export function skinStyle(name: UiSkinName): CSSProperties {
    const { src, slice, scale, fill } = UI_SKIN[name];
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
    skin: UiSkinName;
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
