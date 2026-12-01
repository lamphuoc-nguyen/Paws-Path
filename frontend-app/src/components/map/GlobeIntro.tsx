import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import logo from "../../assets/LOGO.svg";
import { LANTERN_ASSETS } from "../HUD/daily/dailyAssets";
import { UI_SKIN, UI_SPRITES } from "../HUD/skin/uiSkin";
import { BackgroundSkyLantern, StorybookGlobeVoyage, TwilightHorizonSilhouette } from "./GlobeIntroArt";
import "./globeIntro.css";

/** The HUD's frame, sprite, and Lantern Sky art decoded up front so panels don't pop in blank. */
const GAME_ART = [
    ...Object.values(UI_SKIN).map((p) => p.src),
    ...Object.values(UI_SPRITES),
    ...Object.values(LANTERN_ASSETS),
];

/** Shown at least this long, so the intro reads as an intro and not a flicker. */
const MIN_MS = 1500;
/** Never keep the player out longer than this, even if tiles are still streaming. */
const MAX_MS = 20000;

const STARS = Array.from({ length: 22 }, (_, i) => ({
    left: `${(i * 41 + 7) % 96 + 2}%`,
    top: `${(i * 53 + 9) % 72 + 4}%`,
    size: i % 3 === 0 ? 3 : 2,
    delay: `${(i % 6) * 0.42}s`,
}));

const SKY_LANTERNS = [
    { left: "8%", bottom: "14%", scale: 0.9, delay: "0s", duration: "10s" },
    { left: "18%", bottom: "26%", scale: 0.65, delay: "2.4s", duration: "12s" },
    { left: "30%", bottom: "10%", scale: 0.75, delay: "4.6s", duration: "11s" },
    { left: "72%", bottom: "12%", scale: 0.85, delay: "1.4s", duration: "10.5s" },
    { left: "83%", bottom: "24%", scale: 0.68, delay: "3.8s", duration: "12.5s" },
    { left: "91%", bottom: "16%", scale: 0.95, delay: "5.2s", duration: "9.8s" },
];

const TAP_SPARKS = [
    { dx: -64, dy: -46, glyph: "✦", color: "#fde047" },
    { dx: 68, dy: -42, glyph: "✦", color: "#fbbf24" },
    { dx: -48, dy: 44, glyph: "•", color: "#67e8f9" },
    { dx: 52, dy: 46, glyph: "✦", color: "#6ee7b7" },
    { dx: 0, dy: -74, glyph: "✦", color: "#fffbeb" },
    { dx: -76, dy: 4, glyph: "•", color: "#fde68a" },
    { dx: 78, dy: 6, glyph: "•", color: "#fde68a" },
];

type Props = {
    /** The basemap style has been fetched. */
    styleReady: boolean;
    /** MapLibre fired `load`. */
    mapLoaded: boolean;
    /** The first frame of tiles is drawn (MapLibre's first `idle`). */
    tilesReady: boolean;
};

/** Opening screen for the globe: Lantern Sky Voyage diorama + 4-milestone expedition route loader. */
export default function GlobeIntro({ styleReady, mapLoaded, tilesReady }: Props) {
    const { t } = useTranslation("mapui");
    const [artReady, setArtReady] = useState(false);
    const [minShown, setMinShown] = useState(false);
    const [timedOut, setTimedOut] = useState(false);
    const [gone, setGone] = useState(false);
    const [tapKey, setTapKey] = useState(0);

    // Pick one fun geography fact per visit so the load feels charming and educational.
    const tipIndex = useMemo(() => Math.floor(Math.random() * 3), []);

    useEffect(() => {
        let alive = true;
        // A missing sprite must not block the intro, hence allSettled.
        Promise.allSettled(
            GAME_ART.map((src) => {
                const img = new Image();
                img.src = src;
                return img.decode();
            })
        ).then(() => {
            if (alive) setArtReady(true);
        });
        const min = setTimeout(() => setMinShown(true), MIN_MS);
        const max = setTimeout(() => setTimedOut(true), MAX_MS);
        return () => {
            alive = false;
            clearTimeout(min);
            clearTimeout(max);
        };
    }, []);

    const steps = [
        { key: "style", done: styleReady, label: t("intro.style") },
        { key: "globe", done: mapLoaded, label: t("intro.globe") },
        { key: "art", done: artReady, label: t("intro.art") },
        { key: "tiles", done: tilesReady, label: t("intro.tiles") },
    ];
    const doneCount = steps.filter((s) => s.done).length;
    const ready = timedOut || (doneCount === steps.length && minShown);
    const pct = ready ? 100 : Math.round((doneCount / steps.length) * 100);
    const status = steps.find((s) => !s.done)?.label ?? t("intro.ready");
    const tips = t("intro.tips", { returnObjects: true }) as string[];
    const tipText = Array.isArray(tips) && tips.length > 0 ? tips[tipIndex % tips.length] : "";

    // Unmount after the fade so nothing sits over the globe.
    useEffect(() => {
        if (!ready) return;
        const id = setTimeout(() => setGone(true), 620);
        return () => clearTimeout(id);
    }, [ready]);

    if (gone) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy={!ready}
            className={[
                "gi-stage fixed inset-0 z-[150] flex flex-col items-center justify-center gap-5 overflow-hidden px-4 py-6",
                ready ? "gi-stage-exit" : "opacity-100",
            ].join(" ")}
        >
            {/* Twinkling Twilight Starfield */}
            {STARS.map((s, i) => (
                <span
                    key={i}
                    aria-hidden="true"
                    className="gi-twinkle pointer-events-none absolute rounded-full bg-[#fef3c7]"
                    style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
                />
            ))}

            {/* Drifting Background Silk Sky-Lanterns */}
            {SKY_LANTERNS.map((l, i) => (
                <BackgroundSkyLantern key={i} {...l} />
            ))}

            {/* Misty Mountain & Pagoda Silhouette Horizon */}
            <TwilightHorizonSilhouette />

            {/* ── 1. BRAND HEADER WITH DELICATE GOLD FLOURISH ── */}
            <div className="relative z-10 flex flex-col items-center gap-1.5 text-center">
                <img
                    src={logo}
                    alt=""
                    aria-hidden="true"
                    className="h-10 drop-shadow-[0_4px_14px_rgba(251,191,36,0.28)] sm:h-12"
                />
                <div className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#fde68a]/90">
                    <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-[#e4b04a]" />
                    <span>{t("intro.tagline")}</span>
                    <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-[#e4b04a]" />
                </div>
            </div>

            {/* ── 2. INTERACTIVE STORYBOOK EARTH & LANTERN VOYAGE CENTERPIECE ── */}
            <button
                type="button"
                onClick={() => setTapKey((k) => k + 1)}
                aria-label={t("intro.tapHint")}
                className="relative z-10 cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
            >
                <StorybookGlobeVoyage tappedKey={tapKey} />

                {tapKey > 0 && (
                    <span key={tapKey} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                        {TAP_SPARKS.map((sp, i) => (
                            <span
                                key={i}
                                className="gi-spark-dot text-sm font-black"
                                style={
                                    {
                                        color: sp.color,
                                        "--gi-dx": `${sp.dx}px`,
                                        "--gi-dy": `${sp.dy}px`,
                                    } as CSSProperties
                                }
                            >
                                {sp.glyph}
                            </span>
                        ))}
                    </span>
                )}
            </button>

            {/* ── 3. 4-MILESTONE LANTERN EXPEDITION LOADER ── */}
            <div className="relative z-10 flex w-[min(88vw,420px)] flex-col items-center gap-3">
                {/* Progress Bar + Gliding Mini Biplane Rider */}
                <div className="relative w-full pt-2">
                    <div
                        role="progressbar"
                        aria-label={t("intro.label")}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="relative h-3.5 w-full overflow-hidden rounded-full border border-[#e4b04a]/75 bg-[#0a0f29]/90 p-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.6),0_0_20px_rgba(251,191,36,0.18)]"
                    >
                        {pct > 0 && (
                            <div
                                aria-hidden="true"
                                className="gi-bar-fill h-full rounded-full transition-[width] duration-500 ease-out"
                                style={{ width: `${pct}%`, minWidth: 12 }}
                            />
                        )}
                    </div>

                    {/* Gliding Glowing Lantern Rider */}
                    <span
                        aria-hidden="true"
                        className="gi-rider-bob pointer-events-none absolute top-0 -translate-x-1/2 transition-[left] duration-500 ease-out"
                        style={{ left: `${Math.max(4, Math.min(96, pct))}%` }}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" fill="#fbbf24" opacity=".35" />
                            <path d="M7.5 6.5 C4.5 9.5, 4.5 14.5, 7.5 17.5 L16.5 17.5 C19.5 14.5, 19.5 9.5, 16.5 6.5 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.4" />
                            <ellipse cx="12" cy="12" rx="3" ry="4" fill="#fffbeb" opacity=".95" />
                        </svg>
                    </span>
                </div>

                {/* 4 Igniting Milestone Lantern Nodes + Status Caption & % */}
                <div className="flex w-full items-center justify-between gap-3 px-0.5">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                        {steps.map((s) => (
                            <span
                                key={s.key}
                                className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                                    s.done || ready
                                        ? "gi-node-lit border-[#fef08a] bg-[#fbbf24] shadow-[0_0_8px_#fbbf24]"
                                        : "border-indigo-300/40 bg-indigo-950/80"
                                }`}
                            />
                        ))}
                    </div>

                    <p className="min-w-0 flex-1 truncate text-center text-sm font-extrabold text-[#fffbeb]">
                        {status}
                    </p>

                    <span className="shrink-0 rounded-full border border-[#e4b04a]/50 bg-[#0d1330]/85 px-2 py-0.5 text-xs font-black tabular-nums text-[#fde68a]">
                        {pct}%
                    </span>
                </div>

                {/* Bite-Sized Explorer Geography Tip */}
                {tipText && (
                    <div className="mt-1 flex items-center gap-2 rounded-2xl border border-[#e4b04a]/30 bg-[#0c122e]/75 px-3.5 py-2 text-center text-xs leading-relaxed text-[#dbeafe] backdrop-blur-sm">
                        <span className="shrink-0 font-black uppercase tracking-wider text-[#fde68a]">
                            ✦ {t("intro.tipLabel")}
                        </span>
                        <span className="text-left">{tipText}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
