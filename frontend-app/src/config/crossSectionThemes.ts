/**
 * Regional looks for the province cross-section (GeologicalStratification): each province gets the
 * landscape and soil of its region, so the view itself teaches geography (red basalt under the
 * Central Highlands, river mud under the deltas, limestone under karst country...). Soil colours are
 * CSS filters over the shared layer art (/images/geology/layers), so no per-region art is needed;
 * the landscape is drawn by SceneryCanvas on the sky's pixel grid.
 */

export type RegionKey = "delta" | "highlands" | "karst" | "coast" | "mountains";
export type SoilLayerKey = "organic" | "topsoil" | "subsoil" | "parent" | "bedrock";

export interface CrossSectionTheme {
    region: RegionKey | null;
    /** CSS filter per soil layer ("" keeps the original colours). */
    soil: Record<SoilLayerKey, string>;
    /** CSS filter on the pixel field and sky. */
    field: string;
    /** Wash over the sky (CSS background), e.g. mountain mist. */
    skyWash: string | null;
    /** Top of the groundwater, in % of the soil stack (null: too deep to show). */
    waterTable: number | null;
}

/**
 * Vietnam's 34 provinces (2025) by region. Anything else keeps the original look. Keep in sync with
 * the provinces.region_code column (V43__province_regions.sql), which Memory Quiz uses.
 */
const PROVINCE_REGION: Record<string, RegionKey> = {
    // River deltas: the Red River and the Mekong.
    "ha-noi": "delta", "hai-phong": "delta", "bac-ninh": "delta", "hung-yen": "delta",
    "an-giang": "delta", "can-tho": "delta", "ca-mau": "delta", "dong-thap": "delta", "vinh-long": "delta",
    "tay-ninh": "delta", "ho-chi-minh": "delta", "tp-ho-chi-minh": "delta",
    // Central Highlands and the red-soil Southeast.
    "gia-lai": "highlands", "dak-lak": "highlands", "lam-dong": "highlands", "dong-nai": "highlands",
    // Limestone (karst) country, from Ha Giang's plateau to Ha Long Bay.
    "ninh-binh": "karst", "cao-bang": "karst", "lang-son": "karst", "tuyen-quang": "karst", "quang-ninh": "karst",
    // The central coast.
    "thanh-hoa": "coast", "nghe-an": "coast", "ha-tinh": "coast", "quang-tri": "coast", "hue": "coast",
    "da-nang": "coast", "quang-ngai": "coast", "khanh-hoa": "coast",
    // Northern mountains and midland hills.
    "lai-chau": "mountains", "dien-bien": "mountains", "son-la": "mountains", "lao-cai": "mountains",
    "phu-tho": "mountains", "thai-nguyen": "mountains",
};

const NO_FILTER: Record<SoilLayerKey, string> = { organic: "", topsoil: "", subsoil: "", parent: "", bedrock: "" };

const THEMES: Record<RegionKey, Omit<CrossSectionTheme, "region">> = {
    // Grey-brown river mud (alluvium) laid down by floods, over clay.
    delta: {
        soil: {
            organic: "saturate(0.7) brightness(0.9)",
            topsoil: "saturate(0.55) brightness(0.82)",
            subsoil: "saturate(0.35) hue-rotate(15deg) brightness(0.88)",
            parent: "saturate(0.4) hue-rotate(10deg) brightness(0.78)",
            bedrock: "saturate(0.6) brightness(0.9)",
        },
        field: "saturate(1.12) brightness(1.03)",
        skyWash: null,
        waterTable: 22,
    },
    // Red basalt soil weathered from ancient volcanoes, over dark basalt.
    highlands: {
        soil: {
            organic: "hue-rotate(-8deg) saturate(1.4)",
            topsoil: "hue-rotate(-22deg) saturate(2.3) brightness(0.92)",
            subsoil: "hue-rotate(-26deg) saturate(2.6) brightness(0.84)",
            parent: "hue-rotate(-20deg) saturate(1.8) brightness(0.66)",
            bedrock: "grayscale(0.75) brightness(0.55) contrast(1.1)",
        },
        field: "saturate(1.05) hue-rotate(-4deg)",
        skyWash: "linear-gradient(to bottom, rgba(255,214,150,0.12), rgba(255,214,150,0) 60%)",
        waterTable: null,
    },
    // Thin dark soil and red clay over pale limestone.
    karst: {
        soil: {
            organic: "",
            topsoil: "saturate(0.9) brightness(0.85)",
            subsoil: "hue-rotate(-14deg) saturate(1.5) brightness(0.95)",
            parent: "grayscale(0.85) sepia(0.12) brightness(2.05) contrast(0.85)",
            bedrock: "grayscale(0.9) brightness(1.55) contrast(0.9)",
        },
        field: "saturate(0.95)",
        skyWash: "linear-gradient(to bottom, rgba(225,238,242,0.18), rgba(225,238,242,0) 55%)",
        waterTable: null,
    },
    // Pale sand near the sea.
    coast: {
        soil: {
            organic: "saturate(0.8) brightness(1.1)",
            topsoil: "saturate(0.85) brightness(1.18)",
            subsoil: "hue-rotate(8deg) saturate(1.25) brightness(1.5)",
            parent: "hue-rotate(6deg) saturate(1.1) brightness(1.35)",
            bedrock: "saturate(0.75) brightness(1.08)",
        },
        field: "saturate(1.08) brightness(1.04)",
        skyWash: null,
        waterTable: 40,
    },
    // Yellow-red hill soil (feralit) over stony slopes.
    mountains: {
        soil: {
            organic: "",
            topsoil: "hue-rotate(-6deg) saturate(1.2) brightness(0.95)",
            subsoil: "hue-rotate(-4deg) saturate(1.7) brightness(1.12)",
            parent: "saturate(0.6) brightness(0.88)",
            bedrock: "grayscale(0.5) brightness(0.82)",
        },
        field: "saturate(0.92) brightness(0.98)",
        skyWash: "linear-gradient(to bottom, rgba(255,255,255,0.28), rgba(255,255,255,0.05) 65%)",
        waterTable: null,
    },
};

export function crossSectionTheme(provinceSlug: string): CrossSectionTheme {
    const region = PROVINCE_REGION[provinceSlug] ?? null;
    if (!region) return { region: null, soil: NO_FILTER, field: "", skyWash: null, waterTable: null };
    return { region, ...THEMES[region] };
}

export const REGION_KEYS: readonly RegionKey[] = ["delta", "highlands", "karst", "coast", "mountains"];

/** Each region's colour on the globe's Regions view (and its legend). */
export const REGION_COLOR: Record<RegionKey, string> = {
    delta: "#facc15",
    highlands: "#ef4444",
    karst: "#a78bfa",
    coast: "#38bdf8",
    mountains: "#22c55e",
};

/** MapLibre fill-color for a provinces layer: each province in its region's colour. */
export function regionFillColor(fallback: string): unknown[] {
    const expr: unknown[] = ["match", ["get", "slug"]];
    for (const key of REGION_KEYS) {
        const slugs = Object.keys(PROVINCE_REGION).filter((slug) => PROVINCE_REGION[slug] === key);
        expr.push(slugs, REGION_COLOR[key]);
    }
    expr.push(fallback);
    return expr;
}
