import { useId } from "react";

function useSvgKey(): string {
    return "gi" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Handcrafted Animated Storybook Globe & Lantern Voyage Centerpiece.
 * Replaces the off-brand stock Earth GIF with a luminous Paws & Path diorama:
 *   - Painterly ocean & scrolling storybook continents (with Vietnam's golden star!)
 *   - Drifting translucent clouds & atmospheric sky-glow
 *   - Dual golden celestial orbits with a crimson explorer biplane & 3 glowing silk lanterns
 *   - Subtle crescent moon, soaring swiftlet, and starlight sparkles
 */
export function StorybookGlobeVoyage({ tappedKey = 0 }: { tappedKey?: number }) {
    const id = useSvgKey();
    return (
        <svg
            viewBox="0 0 320 300"
            className="gi-globe-float h-auto w-[min(74vw,300px)] drop-shadow-[0_18px_42px_rgba(4,10,32,0.75)]"
            aria-hidden="true"
        >
            <defs>
                <clipPath id={`${id}sphere`}>
                    <circle cx="160" cy="150" r="82" />
                </clipPath>
                {/* Procedural painterly atmosphere grain */}
                <filter id={`${id}noise`}>
                    <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" seed="9" />
                    <feColorMatrix values="0 0 0 0 .95 0 0 0 0 .9 0 0 0 0 .75 0 0 0 .08 0" />
                </filter>
                <radialGradient id={`${id}halo`} cx="50%" cy="50%" r="50%">
                    <stop offset="52%" stopColor="#38bdf8" stopOpacity=".36" />
                    <stop offset="76%" stopColor="#fbbf24" stopOpacity=".14" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${id}ocean`} cx="36%" cy="32%" r="72%">
                    <stop offset="0%" stopColor="#67e8f9" />
                    <stop offset="42%" stopColor="#0ea5e9" />
                    <stop offset="82%" stopColor="#0369a1" />
                    <stop offset="100%" stopColor="#0c2d5e" />
                </radialGradient>
                <radialGradient id={`${id}rim`} cx="50%" cy="50%" r="50%">
                    <stop offset="74%" stopColor="#000" stopOpacity="0" />
                    <stop offset="100%" stopColor="#071a42" stopOpacity=".46" />
                </radialGradient>
                <linearGradient id={`${id}land`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#86efac" />
                    <stop offset="55%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#15803d" />
                </linearGradient>
                <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff7c2" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
            </defs>

            {/* Breathing Celestial Halo */}
            <circle cx="160" cy="150" r="134" fill={`url(#${id}halo)`} className="gi-aura-breathe" />

            {/* Subtle Starlight & Crescent Moon Accents */}
            <g fill="#fef3c7">
                <path d="M56 72 C48 74 44 82 47 90 C50 97 58 100 66 96 C59 96 54 91 53 84 C52 78 54 74 56 72 Z" fill="#fde68a" opacity=".88" />
                <path d="M266 78 L269 85 L276 88 L269 91 L266 98 L263 91 L256 88 L263 85 Z" className="gi-twinkle" />
                <path d="M44 214 L46 219 L51 221 L46 223 L44 228 L42 223 L37 221 L42 219 Z" className="gi-twinkle" style={{ animationDelay: "1.1s" }} />
                <circle cx="276" cy="204" r="2.2" className="gi-twinkle" style={{ animationDelay: "0.6s" }} />
            </g>

            {/* Outer Counter-Rotating Golden Astrolabe Ring + 3 Mini Glowing Silk Lanterns */}
            <g className="gi-orbit-ccw">
                <circle
                    cx="160"
                    cy="150"
                    r="116"
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                    opacity=".48"
                />
                {/* Orbiting Silk Lantern 1 */}
                <g transform="translate(160 34)">
                    <circle r="10" fill="#fbbf24" opacity=".28" />
                    <path d="M-4 -4 C-7 -1, -7 4, -4 6 L4 6 C7 4, 7 -1, 4 -4 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.1" />
                    <ellipse cy="1" rx="2.2" ry="3" fill="#fffbeb" opacity=".9" />
                    <line y1="6.5" y2="10.5" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                </g>
                {/* Orbiting Silk Lantern 2 */}
                <g transform="translate(60 208)">
                    <circle r="9" fill="#fbbf24" opacity=".24" />
                    <path d="M-3.5 -3.5 C-6 -1, -6 3.5, -3.5 5.5 L3.5 5.5 C6 3.5, 6 -1, 3.5 -3.5 Z" fill="#ef4444" stroke="#fde68a" strokeWidth="1" />
                    <ellipse cy="1" rx="1.8" ry="2.5" fill="#fef3c7" opacity=".88" />
                </g>
                {/* Orbiting Silk Lantern 3 */}
                <g transform="translate(260 208)">
                    <circle r="9" fill="#34d399" opacity=".22" />
                    <path d="M-3.5 -3.5 C-6 -1, -6 3.5, -3.5 5.5 L3.5 5.5 C6 3.5, 6 -1, 3.5 -3.5 Z" fill="#10b981" stroke="#fef08a" strokeWidth="1" />
                    <ellipse cy="1" rx="1.8" ry="2.5" fill="#d1fae5" opacity=".9" />
                </g>
            </g>

            {/* Inner Clockwise Flight Route Ring + Crimson Explorer Biplane (echoes PlayerHud!) */}
            <g className="gi-orbit-cw">
                <circle
                    cx="160"
                    cy="150"
                    r="98"
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="1.4"
                    strokeDasharray="6 6"
                    opacity=".55"
                />
                {/* Biplane nose pointing along clockwise tangent at top (160, 52) */}
                <g transform="translate(160 52)">
                    <path
                        d="M12 0 C12 -.9 11.2 -1.6 10.2 -1.6 H3 L-2 -9 H-4 L-1.5 -1.6 H-7.5 L-9.5 -4.5 H-11 L-9.8 0 L-11 4.5 H-9.5 L-7.5 1.6 H-1.5 L-4 9 H-2 L3 1.6 H10.2 C11.2 1.6 12 .9 12 0 Z"
                        fill="#ef4444"
                        stroke="#fef08a"
                        strokeWidth="1.1"
                    />
                    <circle cx="5" cy="0" r="1.4" fill="#fffbeb" />
                </g>
            </g>

            {/* ── HAND-PAINTED STORYBOOK EARTH SPHERE ── */}
            <g clipPath={`url(#${id}sphere)`}>
                <circle cx="160" cy="150" r="82" fill={`url(#${id}ocean)`} />

                {/* Subtle meridian & latitude lines */}
                <g stroke="#bae6fd" strokeOpacity=".22" strokeWidth="1" fill="none">
                    <ellipse cx="160" cy="150" rx="82" ry="28" />
                    <ellipse cx="160" cy="150" rx="82" ry="56" />
                    <ellipse cx="160" cy="150" rx="34" ry="82" />
                    <ellipse cx="160" cy="150" rx="64" ry="82" />
                </g>

                {/* Smoothly scrolling storybook continents (duplicated 110px apart for seamless spin) */}
                <g className="gi-continents-spin">
                    {[0, 110, 220].map((offset) => (
                        <g key={offset} transform={`translate(${offset} 0)`}>
                            {/* Eurasia / Vietnam S-curve landmass */}
                            <path
                                d="M98 112 Q118 96 146 106 Q168 118 162 138 Q154 152 162 166 Q165 178 152 184 Q138 176 136 162 Q122 152 108 144 Q94 130 98 112 Z"
                                fill={`url(#${id}land)`}
                                stroke="#14532d"
                                strokeWidth="1.2"
                            />
                            {/* Warm desert patch & mountain peaks */}
                            <path d="M114 126 Q128 118 140 128 Q130 136 116 134 Z" fill="#fde088" opacity=".75" />
                            <path d="M126 116 L132 108 L138 116 Z M136 118 L141 111 L146 118 Z" fill="#fffbeb" opacity=".88" />
                            {/* Golden Beacon Star on Vietnam's coast */}
                            <circle cx="157" cy="164" r="4" fill="#fde047" opacity=".45" />
                            <circle cx="157" cy="164" r="2.2" fill="#fffbeb" stroke="#d97706" strokeWidth=".9" />

                            {/* Southern islands & lush archipelago */}
                            <path
                                d="M150 198 Q166 190 184 198 Q188 214 170 218 Q152 214 150 198 Z"
                                fill="#4ade80"
                                stroke="#14532d"
                                strokeWidth="1.1"
                            />
                            <ellipse cx="192" cy="182" rx="7" ry="4" fill="#86efac" stroke="#166534" strokeWidth=".9" />
                        </g>
                    ))}
                </g>

                {/* Drifting puffy storybook clouds */}
                <g className="gi-clouds-drift" fill="#ffffff" opacity=".82">
                    <path d="M98 124 c-7 0 -8 -9 -2 -10 c1 -7 10 -8 14 -3 c3 -5 13 -4 13 3 c6 0 7 9 1 10 Z" />
                    <path d="M174 172 c-6 0 -7 -8 -2 -9 c1 -6 9 -7 12 -2 c3 -4 11 -3 11 2 c5 0 6 8 1 9 Z" opacity=".72" />
                    <path d="M124 198 c-5 0 -6 -6 -1 -7 c1 -5 8 -6 10 -2 c2 -3 9 -2 9 2 c4 0 5 6 1 7 Z" opacity=".62" />
                </g>

                {/* Procedural painterly surface grain + atmospheric rim shading */}
                <circle cx="160" cy="150" r="82" filter={`url(#${id}noise)`} />
                <circle cx="160" cy="150" r="82" fill={`url(#${id}rim)`} />
                {/* Specular glass crescent */}
                <path
                    d="M104 114 A68 68 0 0 1 154 80"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    opacity=".34"
                />
            </g>

            {/* Delicate Gold-Leaf Globe Rim */}
            <circle
                cx="160"
                cy="150"
                r="82.5"
                fill="none"
                stroke={`url(#${id}gold)`}
                strokeWidth="2.4"
                opacity={tappedKey > 0 ? "1" : ".85"}
            />
        </svg>
    );
}

/** Subtle misty Vietnamese mountain & pagoda silhouette framing the bottom horizon. */
export function TwilightHorizonSilhouette() {
    return (
        <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full sm:h-36"
            aria-hidden="true"
        >
            {/* Distant indigo mountain peaks */}
            <path
                d="M0 160 L0 112 Q120 56 240 102 T490 88 T760 116 T1040 74 T1280 104 L1440 82 L1440 160 Z"
                fill="#0b1230"
                opacity=".72"
            />
            {/* Closer misty hills */}
            <path
                d="M0 160 L0 128 Q180 94 360 124 T740 118 T1120 126 T1440 110 L1440 160 Z"
                fill="#070c22"
                opacity=".9"
            />
            {/* Delicate glowing pagoda silhouette on left-ish ridge */}
            <g transform="translate(210 72)" fill="#070c22">
                <path d="M0 32 L18 20 L36 32 H0 Z" />
                <path d="M5 20 L18 10 L31 20 H5 Z" />
                <path d="M10 10 L18 2 L26 10 H10 Z" />
                <rect x="11" y="32" width="14" height="14" />
                <rect x="15.5" y="35" width="5" height="6" rx="1" fill="#fbbf24" opacity=".65" />
            </g>
        </svg>
    );
}

/** Tiny glowing floating silk lantern drifting upward in the twilight sky. */
export function BackgroundSkyLantern({
    left,
    bottom,
    scale = 1,
    delay = "0s",
    duration = "10s",
}: {
    left: string;
    bottom: string;
    scale?: number;
    delay?: string;
    duration?: string;
}) {
    return (
        <svg
            viewBox="0 0 24 32"
            aria-hidden="true"
            className="gi-rise-lantern pointer-events-none absolute"
            style={
                {
                    left,
                    bottom,
                    width: 18 * scale,
                    height: 24 * scale,
                    animationDelay: delay,
                    "--gi-dur": duration,
                } as React.CSSProperties
            }
        >
            <circle cx="12" cy="14" r="11" fill="#fbbf24" opacity=".2" />
            <path d="M6 7 C3 11, 3 19, 7 23 L17 23 C21 19, 21 11, 18 7 Z" fill="#f59e0b" opacity=".88" />
            <ellipse cx="12" cy="15" rx="4" ry="5.5" fill="#fffbeb" opacity=".85" />
            <rect x="7.5" y="22.5" width="9" height="2" rx="1" fill="#92400e" />
        </svg>
    );
}
