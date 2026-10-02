import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import type { TitleDef } from "./titleCatalog";

type Size = "sm" | "md" | "lg";

const SIZES: Record<Size, { h: number; font: number; emblem: number; pad: number }> = {
    sm: { h: 24, font: 11, emblem: 36, pad: 26 },
    md: { h: 30, font: 13, emblem: 44, pad: 32 },
    lg: { h: 36, font: 15, emblem: 54, pad: 40 },
};

/** 8-direction text-shadow = a solid outline that works in every browser (unlike text-stroke on HTML). */
function outline(color: string, w = 1.5): string {
    const d = [
        [w, 0], [-w, 0], [0, w], [0, -w],
        [w, w], [-w, w], [w, -w], [-w, -w],
    ];
    return d.map(([x, y]) => `${x}px ${y}px 0 ${color}`).join(", ");
}

const PETALS = [
    { left: "18%", delay: "0s", img: 2 },
    { left: "48%", delay: "1.1s", img: 5 },
    { left: "78%", delay: "2.2s", img: 8 },
];

/**
 * Game-style title badge ("danh hiệu"). Anatomy, back to front:
 *   aura → pill (gradient + light rim + dark outline + glow) → glitter dots → top gloss
 *   → moving shine → outlined text → oversized emblem overlapping the left edge → sparkles.
 */
export default function TitleBadge({
    title,
    size = "md",
    locked = false,
    className = "",
}: {
    title: TitleDef;
    size?: Size;
    locked?: boolean;
    className?: string;
}) {
    const { t } = useTranslation("titles");
    const s = SIZES[size];
    const { gradient, rim, outline: dark, glow, stroke, flowing } = title.theme;
    const name = t(`names.${title.id}`);

    const pill: CSSProperties = {
        height: s.h,
        paddingLeft: s.pad,
        paddingRight: s.h * 0.55,
        backgroundImage: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]}, ${gradient[2]}${flowing ? `, ${gradient[0]}` : ""})`,
        backgroundSize: flowing ? "300% 100%" : undefined,
        border: `2px solid ${rim}`,
        boxShadow: `0 0 0 1.5px ${dark}, 0 0 14px ${glow}, inset 0 -3px 0 rgba(0,0,0,0.18)`,
    };

    return (
        <span
            className={`relative inline-flex shrink-0 items-center ${locked ? "opacity-60 grayscale" : ""} ${
                !locked && title.aura === "lightning" ? "animate-zap" : ""
            } ${className}`}
            style={{ height: s.emblem, paddingLeft: s.emblem * 0.18 }}
            title={name}
        >
            {/* Aura behind the badge */}
            {!locked && title.aura === "blossom" && (
                <span aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -top-2 bottom-0 overflow-hidden">
                    {PETALS.map((p) => (
                        <img
                            key={p.img}
                            src={`/vfx/blossom-${p.img}.png`}
                            alt=""
                            className="phud-animate-petal absolute h-3 w-3 object-contain opacity-90"
                            style={{ left: p.left, animationDuration: "3.6s, 2.4s", animationDelay: `${p.delay}, ${p.delay}` }}
                        />
                    ))}
                </span>
            )}

            {/* Pill */}
            <span
                className={`relative inline-flex items-center overflow-hidden rounded-full ${flowing && !locked ? "animate-title-flow" : ""}`}
                style={pill}
            >
                {/* glitter */}
                <span
                    aria-hidden="true"
                    className="absolute inset-0 opacity-35 mix-blend-overlay"
                    style={{ backgroundImage: "radial-gradient(#fff 0.8px, transparent 1.3px)", backgroundSize: "7px 7px" }}
                />
                {/* top gloss */}
                <span
                    aria-hidden="true"
                    className="absolute inset-x-1.5 top-[2px] h-[45%] rounded-full bg-gradient-to-b from-white/70 to-white/0"
                />
                {/* moving shine */}
                {!locked && (
                    <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 animate-title-shine bg-gradient-to-r from-transparent via-white/60 to-transparent"
                    />
                )}
                <span
                    className="relative whitespace-nowrap font-black leading-none tracking-wide text-white"
                    style={{ fontSize: s.font, textShadow: `${outline(stroke)}, 0 2px 0 ${dark}` }}
                >
                    {name}
                </span>
            </span>

            {/* Emblem overlapping the left edge */}
            <img
                src={title.emblem}
                alt=""
                aria-hidden="true"
                width={s.emblem}
                height={s.emblem}
                className="absolute left-0 top-1/2 -translate-y-1/2 object-contain"
                style={{ width: s.emblem, height: s.emblem, filter: `drop-shadow(0 2px 0 ${dark}) drop-shadow(0 0 4px ${glow})` }}
            />

            {/* Sparkles */}
            {!locked && (
                <>
                    <span aria-hidden="true" className="absolute -right-1 -top-0.5 animate-twinkle text-[10px] text-white [text-shadow:0_0_4px_#fff]">✦</span>
                    <span aria-hidden="true" className="absolute bottom-0 right-6 animate-twinkle text-[8px] text-white [animation-delay:0.9s] [text-shadow:0_0_4px_#fff]">✦</span>
                </>
            )}
        </span>
    );
}
