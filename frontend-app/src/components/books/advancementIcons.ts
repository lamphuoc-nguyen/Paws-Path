import type { AdvancementTab } from "../../services/booksApi";

const BOOK = "/book-ui-pack/Sprites";

/** Icon per advancement code (unknown codes fall back to a star). */
const ICONS: Record<string, string> = {
    EXP_FIRST_STAMP: "/images/passport/passport.svg",
    EXP_STAMPS_10: "/images/passport/stamp-globe.svg",
    EXP_STAMPS_50: "/images/animals/swiftlet.png",
    EXP_STAMPS_ALL: "/images/daily/mascot.webp",
    EXP_WONDER_1: "/images/geology/stratification.webp",
    EXP_WONDERS_10: "/images/ores/titanium.png",
    EXP_WONDERS_ALL: "/images/passport/stamp-globe.svg",
    EXP_PROVINCE_1: "/images/crops/palm.png",
    EXP_PROVINCES_10: "/images/crops/tea-leaves.png",
    EXP_PROVINCES_ALL: "/images/animals/buffalo.png",
    NAT_FIRST: "/images/crops/green-onion.png",
    NAT_FLORA_5: "/images/crops/dragonfruit.png",
    NAT_FLORA_ALL: "/images/crops/durian.png",
    NAT_FAUNA_3: "/images/animals/duck.gif",
    NAT_FAUNA_ALL: "/images/animals/cow.gif",
    GEO_FIRST_LAYER: "/images/geology/topsoil.png",
    GEO_ALL_LAYERS: "/images/geology/bedrock.png",
    GEO_FIRST_MINERAL: "/images/ores/copper.png",
    GEO_MINERALS_ALL: "/images/ores/gold.png",
    GEO_DISCOVERIES_25: "/images/ores/iron.png",
    GEO_DISCOVERIES_100: "/images/ores/titanium.png",
    DED_FIRST_LOGIN: `${BOOK}/UI_TravelBook_IconHome01a.png`,
    DED_STREAK_3: `${BOOK}/UI_TravelBook_IconEnergy01a.png`,
    DED_STREAK_7: `${BOOK}/UI_TravelBook_IconEnergy01d.png`,
    DED_STREAK_30: `${BOOK}/UI_TravelBook_IconEnergy01g.png`,
    DED_SHIELD: `${BOOK}/UI_TravelBook_IconHeart01a.png`,
    DED_LEVEL_5: `${BOOK}/UI_TravelBook_IconStar01a.png`,
    DED_LEVEL_10: `${BOOK}/UI_TravelBook_IconStar01c.png`,
    DED_FIRST_MEDAL: "/images/ores/silver.png",
};

export function advancementIcon(code: string): string {
    return ICONS[code] ?? `${BOOK}/UI_TravelBook_IconStar01a.png`;
}

export const TAB_ICONS: Record<AdvancementTab, string> = {
    EXPLORER: "/images/passport/passport.svg",
    NATURALIST: "/images/crops/tea-leaves.png",
    GEOLOGIST: "/images/ores/copper.png",
    DEDICATION: `${BOOK}/UI_TravelBook_IconEnergy01a.png`,
};
