/**
 * Player titles ("danh hiệu"). Each title is pure data: an emblem image, a colour theme and
 * an unlock requirement. Add a title by adding an entry here plus its name in
 * i18n/locales/{en,vi}/titles.json — no component changes needed.
 */

export interface TitleTheme {
    /** Pill gradient, left to right. */
    gradient: [string, string, string];
    /** Light inner rim. */
    rim: string;
    /** Dark outer outline. */
    outline: string;
    /** Outer glow colour. */
    glow: string;
    /** Text outline colour (keeps white text readable on any gradient). */
    stroke: string;
    /** Animate the gradient (legendary titles). */
    flowing?: boolean;
}

export type TitleRequirement =
    | { type: "default" }
    | { type: "level"; value: number }
    | { type: "streak"; value: number }
    | { type: "provinces"; value: number }
    | { type: "stamps"; value: number }
    | { type: "discoveries"; value: number }
    | { type: "medals"; value: number };

/**
 * blossom: falling petals (vfx/blossom-*.png). lightning: electric flicker. flame: flickering fire
 * and embers. frost: icy glow and snowflakes. stars: orbiting pixel stars (book UI pack).
 * bubbles: rising bubbles. rainbow: spinning rainbow halo.
 */
export type TitleAura = "blossom" | "lightning" | "flame" | "frost" | "stars" | "bubbles" | "rainbow";

export interface TitleDef {
    id: string;
    emblem: string;
    theme: TitleTheme;
    requirement: TitleRequirement;
    aura?: TitleAura;
    rarity: "common" | "rare" | "epic" | "legendary";
}

export const TITLES: TitleDef[] = [
    {
        id: "rookie",
        emblem: "/images/daily/mascot.webp",
        rarity: "common",
        requirement: { type: "default" },
        theme: { gradient: ["#7dd3fc", "#60a5fa", "#a78bfa"], rim: "#e0f2fe", outline: "#1e3a8a", glow: "rgba(96,165,250,0.55)", stroke: "#1d4ed8" },
    },
    {
        id: "geologist",
        emblem: "/images/ores/copper.png",
        rarity: "common",
        requirement: { type: "level", value: 3 },
        theme: { gradient: ["#fdba74", "#f97316", "#b45309"], rim: "#ffedd5", outline: "#7c2d12", glow: "rgba(249,115,22,0.5)", stroke: "#9a3412" },
    },
    {
        id: "harvest",
        emblem: "/images/crops/dragonfruit.png",
        rarity: "rare",
        requirement: { type: "provinces", value: 3 },
        theme: { gradient: ["#bef264", "#4ade80", "#f472b6"], rim: "#f7fee7", outline: "#14532d", glow: "rgba(74,222,128,0.5)", stroke: "#15803d" },
    },
    {
        id: "blossom",
        emblem: "/vfx/blossom-3.png",
        rarity: "rare",
        aura: "blossom",
        requirement: { type: "streak", value: 3 },
        theme: { gradient: ["#fbcfe8", "#f472b6", "#c084fc"], rim: "#fdf2f8", outline: "#831843", glow: "rgba(244,114,182,0.6)", stroke: "#be185d" },
    },
    {
        id: "mineralKing",
        emblem: "/images/ores/gold.png",
        rarity: "epic",
        requirement: { type: "level", value: 5 },
        theme: { gradient: ["#fde68a", "#f59e0b", "#d97706"], rim: "#fffbeb", outline: "#78350f", glow: "rgba(251,191,36,0.65)", stroke: "#92400e" },
    },
    {
        id: "skyWanderer",
        emblem: "/images/animals/swiftlet.png",
        rarity: "epic",
        requirement: { type: "provinces", value: 10 },
        theme: { gradient: ["#5eead4", "#22d3ee", "#3b82f6"], rim: "#ecfeff", outline: "#164e63", glow: "rgba(34,211,238,0.6)", stroke: "#0e7490" },
    },
    {
        id: "globetrotter",
        emblem: "/images/passport/passport.svg",
        rarity: "rare",
        requirement: { type: "stamps", value: 10 },
        theme: { gradient: ["#93c5fd", "#3b82f6", "#1e40af"], rim: "#eff6ff", outline: "#172554", glow: "rgba(59,130,246,0.55)", stroke: "#1e3a8a" },
    },
    {
        id: "fieldScout",
        emblem: "/images/crops/tea-leaves.png",
        rarity: "common",
        requirement: { type: "discoveries", value: 10 },
        theme: { gradient: ["#d9f99d", "#84cc16", "#4d7c0f"], rim: "#f7fee7", outline: "#1a2e05", glow: "rgba(132,204,22,0.5)", stroke: "#365314" },
    },
    {
        id: "deepDiver",
        emblem: "/images/animals/duck.webp",
        rarity: "rare",
        aura: "bubbles",
        requirement: { type: "provinces", value: 20 },
        theme: { gradient: ["#a5f3fc", "#06b6d4", "#0e7490"], rim: "#ecfeff", outline: "#083344", glow: "rgba(6,182,212,0.6)", stroke: "#155e75" },
    },
    {
        id: "medalist",
        emblem: "/images/ores/silver.png",
        rarity: "rare",
        aura: "stars",
        requirement: { type: "medals", value: 3 },
        theme: { gradient: ["#e2e8f0", "#94a3b8", "#475569"], rim: "#f8fafc", outline: "#0f172a", glow: "rgba(250,204,21,0.55)", stroke: "#334155" },
    },
    {
        id: "fireHeart",
        emblem: "/images/ores/coal.png",
        rarity: "epic",
        aura: "flame",
        requirement: { type: "discoveries", value: 50 },
        theme: { gradient: ["#fde047", "#f97316", "#b91c1c"], rim: "#fff7ed", outline: "#450a0a", glow: "rgba(249,115,22,0.75)", stroke: "#7f1d1d" },
    },
    {
        id: "frostWalker",
        emblem: "/images/crops/cherry-tree.png",
        rarity: "epic",
        aura: "frost",
        requirement: { type: "streak", value: 14 },
        theme: { gradient: ["#e0f2fe", "#7dd3fc", "#3b82f6"], rim: "#f0f9ff", outline: "#0c4a6e", glow: "rgba(125,211,252,0.75)", stroke: "#075985" },
    },
    {
        id: "worldWonder",
        emblem: "/images/passport/stamp-globe.svg",
        rarity: "epic",
        aura: "stars",
        requirement: { type: "stamps", value: 50 },
        theme: { gradient: ["#fca5a5", "#f59e0b", "#22d3ee"], rim: "#fff7ed", outline: "#7f1d1d", glow: "rgba(245,158,11,0.6)", stroke: "#991b1b" },
    },
    {
        id: "unbreakable",
        emblem: "/images/ores/titanium.png",
        rarity: "epic",
        aura: "lightning",
        requirement: { type: "streak", value: 7 },
        theme: { gradient: ["#c4b5fd", "#8b5cf6", "#4c1d95"], rim: "#f5f3ff", outline: "#2e1065", glow: "rgba(139,92,246,0.7)", stroke: "#5b21b6" },
    },
    {
        id: "legend",
        emblem: "/images/daily/mascot.webp",
        rarity: "legendary",
        aura: "blossom",
        requirement: { type: "level", value: 10 },
        theme: {
            gradient: ["#f472b6", "#facc15", "#22d3ee"],
            rim: "#ffffff",
            outline: "#4c0519",
            glow: "rgba(250,204,21,0.75)",
            stroke: "#9d174d",
            flowing: true,
        },
    },
    {
        id: "grandMaster",
        emblem: "/images/ores/gold.png",
        rarity: "legendary",
        aura: "rainbow",
        requirement: { type: "medals", value: 10 },
        theme: {
            gradient: ["#a78bfa", "#f472b6", "#fbbf24"],
            rim: "#ffffff",
            outline: "#2e1065",
            glow: "rgba(167,139,250,0.75)",
            stroke: "#5b21b6",
            flowing: true,
        },
    },
    {
        id: "worldConqueror",
        emblem: "/images/passport/passport.svg",
        rarity: "legendary",
        aura: "flame",
        requirement: { type: "stamps", value: 150 },
        theme: {
            gradient: ["#fef08a", "#f59e0b", "#dc2626"],
            rim: "#ffffff",
            outline: "#431407",
            glow: "rgba(245,158,11,0.8)",
            stroke: "#9a3412",
            flowing: true,
        },
    },
];

export const DEFAULT_TITLE_ID = "rookie";

export function getTitle(id: string | null | undefined): TitleDef {
    return TITLES.find((t) => t.id === id) ?? TITLES[0];
}

export interface PlayerStats {
    level: number;
    bestStreak: number;
    provincesDiscovered: number;
    /** Passport stamps (landmarks visited). */
    stamps: number;
    /** Discoveries in total (map + geology). */
    discoveries: number;
    /** Mastery medals claimed. */
    medals: number;
}

/** Current value toward a requirement (for "3 / 5" progress text). */
export function requirementProgress(req: TitleRequirement, stats: PlayerStats): { current: number; target: number } {
    switch (req.type) {
        case "default":
            return { current: 1, target: 1 };
        case "level":
            return { current: stats.level, target: req.value };
        case "streak":
            return { current: stats.bestStreak, target: req.value };
        case "provinces":
            return { current: stats.provincesDiscovered, target: req.value };
        case "stamps":
            return { current: stats.stamps, target: req.value };
        case "discoveries":
            return { current: stats.discoveries, target: req.value };
        case "medals":
            return { current: stats.medals, target: req.value };
    }
}

export function isUnlocked(title: TitleDef, stats: PlayerStats): boolean {
    const { current, target } = requirementProgress(title.requirement, stats);
    return current >= target;
}
