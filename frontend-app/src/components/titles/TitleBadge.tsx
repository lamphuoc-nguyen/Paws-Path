import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import type { TitleDef } from "./titleCatalog";
import { useGamePrefs } from "../../utils/gamePrefs";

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

const FLAMES = [12, 30, 50, 70, 88];
const EMBERS = [
    { left: "25%", delay: "0s", x: "-5px" },
    { left: "60%", delay: "0.7s", x: "6px" },
    { left: "82%", delay: "1.3s", x: "-3px" },
];
const SNOW = [
    { left: "14%", delay: "0s" },
    { left: "46%", delay: "1.3s" },
    { left: "76%", delay: "2.4s" },
];
const BUBBLES = [
    { left: "20%", delay: "0s", size: 6 },
    { left: "45%", delay: "0.9s", size: 4 },
    { left: "70%", delay: "1.6s", size: 7 },
    { left: "88%", delay: "2.2s", size: 4 },
];

/** Behind-the-badge effects for the newer auras (blossom and lightning are handled inline). */
function Aura({ aura, glow }: { aura: TitleDef["aura"]; glow: string }) {
    switch (aura) {
        case "flame":
            return (
                <span aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -top-3 bottom-1">
                    {FLAMES.map((left, i) => (
                        <span
                            key={left}
                            className="title-flame absolute bottom-0 h-5 w-3 rounded-[50%_50%_45%_45%/60%_60%_40%_40%] blur-[0.5px]"
                            style={{
                                left: `${left}%`,
                                background: "radial-gradient(ellipse at 50% 80%, #fff7c2 0%, #fbbf24 35%, #f97316 65%, rgba(239,68,68,0) 100%)",
                                animationDelay: `${i * 0.17}s`,
                            }}
                        />
                    ))}
                    {EMBERS.map((e) => (
                        <span
                            key={e.left}
                            className="title-ember absolute bottom-2 h-1 w-1 rounded-full bg-[#fde047] shadow-[0_0_4px_#f97316]"
                            style={{ left: e.left, animationDelay: e.delay, ["--ember-x" as string]: e.x }}
                        />
                    ))}
                </span>
            );
        case "frost":
            return (
                <>
                    <span aria-hidden="true" className="title-frost-glow pointer-events-none absolute inset-y-[18%] left-[10%] right-0 rounded-full" />
                    <span aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -top-2 bottom-0 overflow-hidden">
                        {SNOW.map((s) => (
                            <span
                                key={s.left}
                                className="phud-animate-petal text-[9px] leading-none text-white [text-shadow:0_0_3px_#67e8f9]"
                                style={{ left: s.left, animationDuration: "3.2s, 2s", animationDelay: `${s.delay}, ${s.delay}` }}
                            >
                                ❄
                            </span>
                        ))}
                    </span>
                </>
            );
        case "stars":
            return (
                <span aria-hidden="true" className="title-orbit pointer-events-none absolute left-1/2 top-1/2 -ml-[36px] -mt-[36px] h-[72px] w-[72px]">
                    {[0, 120, 240].map((deg) => (
                        <img
                            key={deg}
                            src="/book-ui-pack/Sprites/UI_TravelBook_IconStar01a.png"
                            alt=""
                            className="absolute left-1/2 top-1/2 h-3 w-3 [image-rendering:pixelated]"
                            style={{ transform: `rotate(${deg}deg) translate(36px) rotate(-${deg}deg)`, marginLeft: -6, marginTop: -6, filter: `drop-shadow(0 0 3px ${glow})` }}
                        />
                    ))}
                </span>
            );
        case "bubbles":
            return (
                <span aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -top-4 bottom-0 overflow-hidden">
                    {BUBBLES.map((b) => (
                        <span
                            key={b.left}
                            className="title-bubble absolute bottom-0 rounded-full border border-white/90 bg-cyan-200/30"
                            style={{ left: b.left, width: b.size, height: b.size, animationDelay: b.delay }}
                        />
                    ))}
                </span>
            );
        case "rainbow":
            return (
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-[-6px] left-[6%] right-[-6px] overflow-hidden rounded-full opacity-80 blur-[5px]">
                    <span
                        className="title-spin absolute left-1/2 top-1/2 h-[300%] w-[160%] -translate-x-1/2 -translate-y-1/2"
                        style={{ background: "conic-gradient(#f43f5e, #f59e0b, #facc15, #22c55e, #06b6d4, #6366f1, #d946ef, #f43f5e)" }}
                    />
                </span>
            );
        default:
            return null;
    }
}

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
    // Animated effects only on unlocked badges, and only when "Title effects" is on (Settings → Game).
    const { titleEffects } = useGamePrefs();
    const fx = !locked && titleEffects;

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
                fx && title.aura === "lightning" ? "animate-zap" : ""
            } ${className}`}
            style={{ height: s.emblem, paddingLeft: s.emblem * 0.18 }}
            title={name}
        >
            {/* Aura behind the badge */}
            {fx && title.aura === "blossom" && (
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

            {fx && <Aura aura={title.aura} glow={glow} />}

            {/* Pill */}
            <span
                className={`relative inline-flex items-center overflow-hidden rounded-full ${flowing && fx ? "animate-title-flow" : ""}`}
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
                {fx && (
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
            {fx && (
                <>
                    <span aria-hidden="true" className="absolute -right-1 -top-0.5 animate-twinkle text-[10px] text-white [text-shadow:0_0_4px_#fff]">✦</span>
                    <span aria-hidden="true" className="absolute bottom-0 right-6 animate-twinkle text-[8px] text-white [animation-delay:0.9s] [text-shadow:0_0_4px_#fff]">✦</span>
                </>
            )}
        </span>
    );
}
