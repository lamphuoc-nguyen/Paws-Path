import type { CSSProperties, ElementType, ReactNode } from "react";

import { PIXEL_SKINS } from "./pixelSkin";
import type { PixelSkinName, PixelSlice } from "./pixelSkin";

function sides(slice: PixelSlice): [number, number, number, number] {
    return typeof slice === "number" ? [slice, slice, slice, slice] : slice;
}

/** CSS that paints `skin` as a crisp 9-slice border image on any element. */
// eslint-disable-next-line react-refresh/only-export-components
export function pixelFrameStyle(skin: PixelSkinName): CSSProperties {
    const { src, slice, scale, fill } = PIXEL_SKINS[skin];
    const [t, r, b, l] = sides(slice);
    return {
        borderStyle: "solid",
        borderWidth: `${t * scale}px ${r * scale}px ${b * scale}px ${l * scale}px`,
        borderImageSource: `url("${src}")`,
        borderImageSlice: `${t} ${r} ${b} ${l}${fill ? " fill" : ""}`,
        borderImageRepeat: "stretch",
        imageRendering: "pixelated",
    };
}

type PixelFrameProps = {
    skin: PixelSkinName;
    as?: ElementType;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
} & Record<string, unknown>;

/** Box whose background/border is a pixel-art 9-slice sprite from the HUD skin. */
export default function PixelFrame({ skin, as: Tag = "div", className = "", style, children, ...rest }: PixelFrameProps) {
    return (
        <Tag className={className} style={{ ...pixelFrameStyle(skin), ...style }} {...rest}>
            {children}
        </Tag>
    );
}
