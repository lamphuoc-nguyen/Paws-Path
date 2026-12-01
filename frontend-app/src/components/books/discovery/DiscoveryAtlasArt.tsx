import { useId } from "react";

export type DiscoveryTabKey = "WONDER" | "FLORA" | "FAUNA" | "MINERAL" | "LAYER";

/**
 * Distortion-free Mahogany & Riveted Brass Folio Cover (automatically shifts to
 * Glacial Spruce & Frost Crystal under `<html data-ui-theme="winter">`).
 */
export function DiscoveryFolioFrame() {
    return (
        <div className="db-frame-bg" aria-hidden="true">
            <span className="db-corner-clasp db-clasp-tl" />
            <span className="db-corner-clasp db-clasp-tr" />
            <span className="db-corner-clasp db-clasp-bl" />
            <span className="db-corner-clasp db-clasp-br" />
            <span className="db-rivet db-rivet-tl" />
            <span className="db-rivet db-rivet-tr" />
            <span className="db-rivet db-rivet-bl" />
            <span className="db-rivet db-rivet-br" />
        </div>
    );
}

/** Sculpted crisp vector emblem for each of the 5 Discovery Book category tabs. */
export function DiscoveryTabGlyph({ tab, size = 20 }: { tab: DiscoveryTabKey; size?: number }) {
    const uid = useId().replace(/:/g, "");
    const gId = `db-tg-${tab}-${uid}`;

    if (tab === "WONDER") {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
                <defs>
                    <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="55%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                </defs>
                <path
                    d="M12 2.2 L14.9 8.2 L21.5 9.1 L16.7 13.7 L17.9 20.3 L12 17.1 L6.1 20.3 L7.3 13.7 L2.5 9.1 L9.1 8.2 Z"
                    fill={`url(#${gId})`}
                    stroke="#78350f"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <circle cx="12" cy="11.5" r="2.2" fill="#fffbeb" opacity="0.85" />
            </svg>
        );
    }

    if (tab === "FLORA") {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
                <defs>
                    <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#86efac" />
                        <stop offset="55%" stopColor="#16a34a" />
                        <stop offset="100%" stopColor="#14532d" />
                    </linearGradient>
                </defs>
                <path
                    d="M19.5 4.5 C12.2 4.5 6.8 8.4 5.5 16.5 C13.2 16.8 18.8 12.2 19.5 4.5 Z"
                    fill={`url(#${gId})`}
                    stroke="#14532d"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <path d="M5 19.5 C8.5 15.5 12.5 12 16.8 7.8" stroke="#dcfce7" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    if (tab === "FAUNA") {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
                <defs>
                    <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fdba74" />
                        <stop offset="100%" stopColor="#c2410c" />
                    </linearGradient>
                </defs>
                <ellipse cx="6.2" cy="9.5" rx="2.1" ry="2.8" transform="rotate(-18 6.2 9.5)" fill={`url(#${gId})`} stroke="#7c2d12" strokeWidth="1.2" />
                <ellipse cx="10.2" cy="6.6" rx="2.1" ry="2.9" transform="rotate(-6 10.2 6.6)" fill={`url(#${gId})`} stroke="#7c2d12" strokeWidth="1.2" />
                <ellipse cx="14.5" cy="6.8" rx="2.1" ry="2.9" transform="rotate(8 14.5 6.8)" fill={`url(#${gId})`} stroke="#7c2d12" strokeWidth="1.2" />
                <ellipse cx="18.1" cy="10.2" rx="2" ry="2.7" transform="rotate(22 18.1 10.2)" fill={`url(#${gId})`} stroke="#7c2d12" strokeWidth="1.2" />
                <path
                    d="M12 11.4 C8.8 11.4 6.6 14 6.8 16.9 C7 19.2 9 20 12 19.4 C15 20 17 19.2 17.2 16.9 C17.4 14 15.2 11.4 12 11.4 Z"
                    fill={`url(#${gId})`}
                    stroke="#7c2d12"
                    strokeWidth="1.3"
                />
            </svg>
        );
    }

    if (tab === "MINERAL") {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
                <defs>
                    <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#bae6fd" />
                        <stop offset="50%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                </defs>
                <polygon
                    points="12,2.5 19.5,8.5 16.5,20.5 7.5,20.5 4.5,8.5"
                    fill={`url(#${gId})`}
                    stroke="#1e3a8a"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <polyline points="4.5,8.5 12,11 19.5,8.5" stroke="#e0f2fe" strokeWidth="1.2" />
                <line x1="12" y1="2.5" x2="12" y2="20.5" stroke="#e0f2fe" strokeWidth="1.1" opacity="0.8" />
            </svg>
        );
    }

    // LAYER (Geological Strata)
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
            <path d="M3.5 7.5 L12 3.5 L20.5 7.5 L12 11.5 Z" fill="#86efac" stroke="#166534" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M3.5 12 L12 16 L20.5 12" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.5 16.5 L12 20.5 L20.5 16.5" stroke="#57534e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

/**
 * Engraved vintage mystery seal for undiscovered Wonder grid tiles.
 */
export function MysterySlotEmblem() {
    return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full p-1.5" aria-hidden="true">
            <circle cx="32" cy="32" r="24" stroke="var(--db-rule)" strokeWidth="1.4" strokeDasharray="3.5 3.5" opacity="0.55" />
            <circle cx="32" cy="32" r="18" fill="var(--db-socket-fill)" stroke="var(--db-rule)" strokeWidth="1.1" opacity="0.7" />
            {/* Tiny cardinal compass ticks */}
            <path d="M32 6 V11 M32 53 V58 M6 32 H11 M53 32 H58" stroke="var(--db-rule)" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <text
                x="32"
                y="40"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Nunito', sans-serif"
                fontWeight="800"
                fontSize="24"
                fill="var(--db-rule)"
                opacity="0.85"
            >
                ?
            </text>
        </svg>
    );
}

/**
 * Illustrated celestial & compass-rose Mystery Plate shown on the right page
 * for undiscovered hidden wonders — replaces the flat dark brown rectangle.
 */
export function MysteryWonderPlate({ tracked }: { tracked: boolean }) {
    const uid = useId().replace(/:/g, "");
    const skyId = `db-msky-${uid}`;
    const glowId = `db-mglow-${uid}`;

    return (
        <svg viewBox="0 0 420 172" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
            <defs>
                <radialGradient id={skyId} cx="50%" cy="48%" r="70%">
                    <stop offset="0%" stopColor="var(--db-mystery-hi)" />
                    <stop offset="65%" stopColor="var(--db-mystery-mid)" />
                    <stop offset="100%" stopColor="var(--db-mystery-lo)" />
                </radialGradient>
                <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={tracked ? "#38bdf8" : "#fde047"} stopOpacity="0.42" />
                    <stop offset="100%" stopColor={tracked ? "#38bdf8" : "#fde047"} stopOpacity="0" />
                </radialGradient>
            </defs>

            <rect width="420" height="172" fill={`url(#${skyId})`} />

            {/* Cartographic latitude & longitude arcs */}
            <g stroke="var(--db-brass-hi)" strokeOpacity="0.16" strokeWidth="1">
                <ellipse cx="210" cy="86" rx="160" ry="62" fill="none" strokeDasharray="4 5" />
                <ellipse cx="210" cy="86" rx="108" ry="42" fill="none" />
                <line x1="24" y1="86" x2="396" y2="86" strokeDasharray="3 5" />
                <line x1="210" y1="12" x2="210" y2="160" strokeDasharray="3 5" />
            </g>

            {/* Distant mountain silhouette along the bottom */}
            <path
                d="M0 172 L0 144 L48 122 L92 140 L146 112 L195 136 L252 108 L305 134 L362 118 L420 140 L420 172 Z"
                fill="#000000"
                fillOpacity="0.24"
            />

            {/* Scattered constellation stars */}
            {[
                [46, 36, 1.8],
                [88, 52, 1.3],
                [128, 28, 2.1],
                [302, 34, 2],
                [354, 48, 1.4],
                [378, 26, 1.7],
                [64, 114, 1.4],
                [348, 108, 1.6],
            ].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill="#fef9c3" opacity={0.45 + (i % 3) * 0.2} />
            ))}

            {/* Center radiant compass medallion */}
            <circle cx="210" cy="84" r="56" fill={`url(#${glowId})`} />
            <g className={tracked ? "db-radar-spin" : ""} style={{ transformOrigin: "210px 84px" }}>
                <circle
                    cx="210"
                    cy="84"
                    r="42"
                    fill="none"
                    stroke={tracked ? "#7dd3fc" : "#fde68a"}
                    strokeWidth="1.6"
                    strokeDasharray="6 4"
                    opacity="0.72"
                />
                <path
                    d="M210 34 L214 48 L210 44 L206 48 Z M210 134 L214 120 L210 124 L206 120 Z M160 84 L174 80 L170 84 L174 88 Z M260 84 L246 80 L250 84 L246 88 Z"
                    fill={tracked ? "#7dd3fc" : "#fde68a"}
                    opacity="0.78"
                />
            </g>

            {/* Inner sealed brass ring + embossed question mark */}
            <circle cx="210" cy="84" r="28" fill="rgba(12, 16, 32, 0.58)" stroke="var(--db-brass-mid)" strokeWidth="2.2" />
            <circle cx="210" cy="84" r="23" fill="none" stroke="var(--db-brass-hi)" strokeWidth="1" opacity="0.55" />
            <text
                x="210"
                y="95"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Nunito', sans-serif"
                fontWeight="800"
                fontSize="32"
                fill={tracked ? "#bae6fd" : "#fef08a"}
            >
                ?
            </text>

            {/* Subtle ornate frame border */}
            <rect
                x="8"
                y="8"
                width="404"
                height="156"
                rx="10"
                fill="none"
                stroke="var(--db-brass-hi)"
                strokeOpacity="0.28"
                strokeWidth="1.2"
            />
        </svg>
    );
}

/** Ornamental cartographer's rule divider with a central brass diamond. */
export function OrnatePageDivider() {
    return (
        <div className="my-2 flex items-center gap-2" aria-hidden="true">
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[var(--db-rule)] to-[var(--db-rule)] opacity-55" />
            <span className="h-2 w-2 rotate-45 border border-[var(--db-rule)] bg-[var(--db-brass-hi)]" />
            <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[var(--db-rule)] to-[var(--db-rule)] opacity-55" />
        </div>
    );
}
