/**
 * Regional looks for the province cross-section (GeologicalStratification): each province gets the
 * landscape and soil of its region, so the view itself teaches geography (red basalt under the
 * Central Highlands, river mud under the deltas, limestone under karst country...). Soil colours are
 * CSS filters over the shared layer art (/images/geology/layers), so no per-region art is needed;
 * the landscape is drawn by SceneryCanvas on the sky's pixel grid.
 */

export type RegionKey = "delta" | "highlands" | "karst" | "coast" | "mountains" | "rainforest" | "volcanic" | "drylands"
    | "alpine" | "mediterranean" | "temperate" | "nordic" | "moorland"
    | "desert" | "steppe" | "plateau" | "plains";
/** The landscape drawn above the soil: the region's own, or a place's special one (a big industrial city). */
export type SceneKey = RegionKey | "city";
/** Big cities drawn with their own skyline: famous buildings and everyday housing. */
export type CityKey = "saigon" | "hanoi" | "haiphong" | "bangkok" | "singapore" | "jakarta" | "kualalumpur" | "manila"
    | "london" | "paris" | "berlin" | "hamburg" | "vienna" | "madrid"
    | "tokyo" | "osaka" | "seoul" | "shanghai" | "beijing" | "guangdong" | "mumbai" | "delhi" | "tehran" | "riyadh";
export type SoilLayerKey = "organic" | "topsoil" | "subsoil" | "parent" | "bedrock";

export interface CrossSectionTheme {
    region: RegionKey | null;
    /** What SceneryCanvas draws (usually the region; a city keeps its region's soil). */
    scene: SceneKey | null;
    /** Which city's skyline, when the scene is "city". */
    city: CityKey | null;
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
 * Vietnam's 34 provinces (2025) by region, used while the provinces' GeoJSON (which carries every
 * province's region, from the provinces.region_code column) hasn't loaded. Keep in sync with
 * V43__province_regions.sql; the rest of Southeast Asia (V47) only comes from the data.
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

/** Big industrial cities: factories and power lines on the outskirts, their own skyline downtown. */
const PROVINCE_CITY: Record<string, CityKey> = {
    "tp-ho-chi-minh": "saigon",
    "ha-noi": "hanoi",
    "hai-phong": "haiphong",
    "bangkok": "bangkok",
    "central-singapore": "singapore", "north-east-singapore": "singapore", "north-west-singapore": "singapore",
    "south-east-singapore": "singapore", "south-west-singapore": "singapore",
    "jakarta": "jakarta",
    "kuala-lumpur": "kualalumpur",
    "metro-manila": "manila",
    // Europe (V49).
    "london": "london",
    "ile-de-france": "paris",
    "berlin": "berlin",
    "hamburg": "hamburg",
    "vienna": "vienna",
    "madrid": "madrid",
    // The rest of Asia (V51).
    "tokyo": "tokyo",
    "osaka": "osaka",
    "seoul": "seoul",
    "shanghai": "shanghai",
    "beijing": "beijing",
    "guangdong": "guangdong",
    "maharashtra": "mumbai",
    "delhi": "delhi",
    "tehran": "tehran",
    "riyadh": "riyadh",
};

const NO_FILTER: Record<SoilLayerKey, string> = { organic: "", topsoil: "", subsoil: "", parent: "", bedrock: "" };

const THEMES: Record<RegionKey, Omit<CrossSectionTheme, "region" | "scene" | "city">> = {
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
    // Deep red-yellow clay washed by rain all year, with a thick dark layer of rotting leaves on top.
    rainforest: {
        soil: {
            organic: "saturate(1.2) brightness(0.62)",
            topsoil: "hue-rotate(-12deg) saturate(1.6) brightness(0.8)",
            subsoil: "hue-rotate(-4deg) saturate(2.1) brightness(1.08)",
            parent: "hue-rotate(4deg) saturate(1.6) brightness(1.05)",
            bedrock: "saturate(0.7) brightness(0.8)",
        },
        field: "saturate(1.25) hue-rotate(6deg) brightness(0.96)",
        skyWash: "linear-gradient(to bottom, rgba(200,230,215,0.25), rgba(200,230,215,0.04) 60%)",
        waterTable: 46,
    },
    // Young, dark soil made from volcanic ash, over black volcanic rock.
    volcanic: {
        soil: {
            organic: "saturate(0.8) brightness(0.7)",
            topsoil: "saturate(0.55) brightness(0.62)",
            subsoil: "saturate(0.5) brightness(0.55) contrast(1.1)",
            parent: "grayscale(0.6) brightness(0.5) contrast(1.15)",
            bedrock: "grayscale(0.9) brightness(0.38) contrast(1.2)",
        },
        field: "saturate(1.15) brightness(1.02)",
        skyWash: "linear-gradient(to bottom, rgba(210,210,215,0.2), rgba(210,210,215,0) 55%)",
        waterTable: null,
    },
    // Pale, sandy and sometimes salty soil on dry plains.
    drylands: {
        soil: {
            organic: "saturate(0.6) brightness(1.05)",
            topsoil: "sepia(0.35) saturate(0.9) brightness(1.25)",
            subsoil: "sepia(0.3) hue-rotate(6deg) saturate(1.1) brightness(1.45)",
            parent: "sepia(0.2) saturate(0.9) brightness(1.25)",
            bedrock: "saturate(0.6) brightness(1.05)",
        },
        field: "sepia(0.25) saturate(0.85) brightness(1.06)",
        skyWash: "linear-gradient(to bottom, rgba(255,226,170,0.18), rgba(255,226,170,0) 60%)",
        waterTable: null,
    },
    // Thin, stony soil over hard Alpine rock, cold and bright under thin air.
    alpine: {
        soil: {
            organic: "saturate(0.8) brightness(0.85)",
            topsoil: "saturate(0.7) brightness(0.9)",
            subsoil: "grayscale(0.4) brightness(1.05)",
            parent: "grayscale(0.7) brightness(1.15) contrast(1.05)",
            bedrock: "grayscale(0.85) brightness(0.95) contrast(1.15)",
        },
        field: "saturate(1.05) hue-rotate(-6deg) brightness(1.04)",
        skyWash: "linear-gradient(to bottom, rgba(235,245,255,0.3), rgba(235,245,255,0) 60%)",
        waterTable: null,
    },
    // Red terra rossa clay over pale limestone, sun-baked in summer.
    mediterranean: {
        soil: {
            organic: "saturate(0.8) brightness(0.95)",
            topsoil: "hue-rotate(-18deg) saturate(1.9) brightness(0.98)",
            subsoil: "hue-rotate(-20deg) saturate(2.2) brightness(1.05)",
            parent: "grayscale(0.7) sepia(0.2) brightness(1.8) contrast(0.9)",
            bedrock: "grayscale(0.85) brightness(1.45) contrast(0.9)",
        },
        field: "sepia(0.15) saturate(0.95) brightness(1.06)",
        skyWash: "linear-gradient(to bottom, rgba(255,236,190,0.16), rgba(255,236,190,0) 60%)",
        waterTable: null,
    },
    // Dark brown forest soil and yellow loess, the fertile farmland of Europe's lowlands.
    temperate: {
        soil: {
            organic: "saturate(0.9) brightness(0.8)",
            topsoil: "saturate(0.8) brightness(0.85)",
            subsoil: "sepia(0.35) hue-rotate(4deg) saturate(1.2) brightness(1.25)",
            parent: "sepia(0.4) saturate(1.1) brightness(1.3)",
            bedrock: "saturate(0.6) brightness(0.95)",
        },
        field: "saturate(1.08) hue-rotate(4deg)",
        skyWash: "linear-gradient(to bottom, rgba(220,232,240,0.14), rgba(220,232,240,0) 55%)",
        waterTable: 34,
    },
    // Thin, grey-bleached acid soil (podzol) over granite scraped bare by the ice.
    nordic: {
        soil: {
            organic: "saturate(0.7) brightness(0.65)",
            topsoil: "grayscale(0.6) brightness(1.2)",
            subsoil: "hue-rotate(-8deg) saturate(1.5) brightness(0.95)",
            parent: "grayscale(0.5) brightness(1.0)",
            bedrock: "grayscale(0.6) hue-rotate(-10deg) saturate(0.8) brightness(1.1) contrast(1.1)",
        },
        field: "saturate(0.95) hue-rotate(10deg) brightness(0.98)",
        skyWash: "linear-gradient(to bottom, rgba(200,225,240,0.28), rgba(200,225,240,0) 60%)",
        waterTable: 48,
    },
    // Black, wet peat over old, hard rock.
    moorland: {
        soil: {
            organic: "saturate(0.6) brightness(0.55)",
            topsoil: "saturate(0.5) brightness(0.5)",
            subsoil: "saturate(0.6) brightness(0.7)",
            parent: "grayscale(0.6) brightness(0.85)",
            bedrock: "grayscale(0.85) brightness(0.75) contrast(1.15)",
        },
        field: "saturate(0.85) hue-rotate(-8deg) brightness(0.96)",
        skyWash: "linear-gradient(to bottom, rgba(225,228,235,0.3), rgba(225,228,235,0.04) 60%)",
        waterTable: 20,
    },
    // Loose, pale sand and gravel with almost no humus, over sandstone; water lies far down.
    desert: {
        soil: {
            organic: "sepia(0.6) saturate(0.9) brightness(1.5)",
            topsoil: "sepia(0.7) saturate(1.2) brightness(1.55)",
            subsoil: "sepia(0.6) hue-rotate(-6deg) saturate(1.4) brightness(1.4)",
            parent: "sepia(0.5) hue-rotate(-10deg) saturate(1.3) brightness(1.15)",
            bedrock: "sepia(0.4) hue-rotate(-12deg) saturate(1.2) brightness(0.95)",
        },
        field: "sepia(0.45) saturate(0.8) brightness(1.1)",
        skyWash: "linear-gradient(to bottom, rgba(255,222,160,0.24), rgba(255,222,160,0) 62%)",
        waterTable: null,
    },
    // Deep black chernozem under the grass, over pale, chalky loess.
    steppe: {
        soil: {
            organic: "saturate(0.6) brightness(0.55)",
            topsoil: "saturate(0.45) brightness(0.48)",
            subsoil: "saturate(0.7) brightness(0.75)",
            parent: "sepia(0.45) saturate(1.0) brightness(1.35)",
            bedrock: "saturate(0.6) brightness(0.95)",
        },
        field: "sepia(0.2) saturate(0.9) hue-rotate(-6deg) brightness(1.04)",
        skyWash: "linear-gradient(to bottom, rgba(205,225,245,0.2), rgba(205,225,245,0) 55%)",
        waterTable: null,
    },
    // Thin, stony, often frozen soil over rock pushed up as India crashed into Asia.
    plateau: {
        soil: {
            organic: "saturate(0.5) brightness(0.8)",
            topsoil: "grayscale(0.4) brightness(0.9)",
            subsoil: "grayscale(0.6) brightness(1.1)",
            parent: "grayscale(0.8) brightness(1.2) contrast(1.05)",
            bedrock: "grayscale(0.9) hue-rotate(-10deg) brightness(0.9) contrast(1.2)",
        },
        field: "sepia(0.3) saturate(0.75) brightness(1.05)",
        skyWash: "linear-gradient(to bottom, rgba(225,238,255,0.32), rgba(225,238,255,0) 60%)",
        waterTable: null,
    },
    // Deep, fine grey-brown silt and yellow loess laid down by great rivers in flood.
    plains: {
        soil: {
            organic: "saturate(0.8) brightness(0.85)",
            topsoil: "saturate(0.65) brightness(0.9)",
            subsoil: "sepia(0.3) saturate(1.05) brightness(1.15)",
            parent: "sepia(0.45) saturate(1.1) brightness(1.3)",
            bedrock: "saturate(0.6) brightness(0.92)",
        },
        field: "sepia(0.12) saturate(1.02) brightness(1.03)",
        skyWash: "linear-gradient(to bottom, rgba(245,232,200,0.16), rgba(245,232,200,0) 55%)",
        waterTable: 30,
    },
};

export const REGION_KEYS: readonly RegionKey[] = [
    "delta", "highlands", "karst", "coast", "mountains", "rainforest", "volcanic", "drylands",
    "alpine", "mediterranean", "temperate", "nordic", "moorland",
    "desert", "steppe", "plateau", "plains",
];

/** A region key from the data ("delta"...), or null for anything unknown. */
export function asRegionKey(value: unknown): RegionKey | null {
    return typeof value === "string" && (REGION_KEYS as readonly string[]).includes(value) ? (value as RegionKey) : null;
}

/** The look of a province's cross-section, from its region in the data (or Vietnam's table above). */
export function crossSectionTheme(provinceSlug: string, dataRegion?: string | null): CrossSectionTheme {
    const region = asRegionKey(dataRegion) ?? PROVINCE_REGION[provinceSlug] ?? null;
    const city = PROVINCE_CITY[provinceSlug] ?? null;
    const scene: SceneKey | null = city ? "city" : region;
    if (!region) return { region: null, scene, city, soil: NO_FILTER, field: "", skyWash: null, waterTable: null };
    return { region, scene, city, ...THEMES[region] };
}

/** Each region's colour on the globe's Regions view (and its legend). */
export const REGION_COLOR: Record<RegionKey, string> = {
    delta: "#facc15",
    highlands: "#ef4444",
    karst: "#a78bfa",
    coast: "#38bdf8",
    mountains: "#22c55e",
    rainforest: "#047857",
    volcanic: "#57534e",
    drylands: "#fb923c",
    alpine: "#e2e8f0",
    mediterranean: "#f97316",
    temperate: "#84cc16",
    nordic: "#0ea5e9",
    moorland: "#c084fc",
    desert: "#eab676",
    steppe: "#9cb36b",
    plateau: "#7c8ea8",
    plains: "#c9a227",
};

/** MapLibre fill-color for a provinces layer: each province in its region's colour (its "region" property). */
export function regionFillColor(fallback: string): unknown[] {
    const expr: unknown[] = ["match", ["coalesce", ["get", "region"], ""]];
    for (const key of REGION_KEYS) expr.push(key, REGION_COLOR[key]);
    expr.push(fallback);
    return expr;
}
