import type { AdvancementTab } from "../../services/booksApi";
import { gameIconSrc } from "../HUD/skin/gameIcons";

const BOOK = "/book-ui-pack/Sprites";
/** Large (256px) glossy pack icon. */
const icon = (name: Parameters<typeof gameIconSrc>[0]) => gameIconSrc(name, 128);

/** Icon per advancement code (unknown codes fall back to a star). */
const ICONS: Record<string, string> = {
    EXP_FIRST_STAMP: icon("pin"),
    EXP_STAMPS_10: "/images/passport/stamp-globe.svg",
    EXP_STAMPS_50: "/images/animals/swiftlet.png",
    EXP_STAMPS_ALL: "/images/daily/mascot.webp",
    EXP_WONDER_1: icon("magnifier"),
    EXP_WONDERS_10: "/images/ores/titanium.png",
    EXP_WONDERS_ALL: icon("trophy"),
    EXP_PROVINCE_1: "/images/crops/palm.png",
    EXP_PROVINCES_10: "/images/crops/tea-leaves.png",
    EXP_PROVINCES_ALL: "/images/animals/buffalo.png",
    EXP_COUNTRIES_3: "/images/passport/passport.svg",
    EXP_COUNTRIES_10: "/images/animals/white-stork.png",
    EXP_COUNTRIES_ALL: icon("planet"),
    EXP_EUROPE_1: "/images/crops/tulip.png",
    EXP_EUROPE_ALL: "/images/animals/reindeer.png",
    EXP_ASIA_ALL: "/images/animals/giant-panda.png",
    NAT_FIRST: "/images/crops/green-onion.png",
    NAT_FLORA_5: "/images/crops/dragonfruit.png",
    NAT_FLORA_ALL: "/images/crops/durian.png",
    NAT_FAUNA_3: "/images/animals/duck.webp",
    NAT_FAUNA_ALL: "/images/animals/cow.gif",
    GEO_FIRST_LAYER: "/images/geology/topsoil.png",
    GEO_ALL_LAYERS: "/images/geology/bedrock.png",
    GEO_FIRST_MINERAL: "/images/ores/copper.png",
    GEO_MINERALS_ALL: "/images/ores/gold.png",
    GEO_DISCOVERIES_25: "/images/ores/iron.png",
    GEO_DISCOVERIES_100: "/images/ores/titanium.png",
    GEO_FIRST_LESSON: "/images/rocks/granite.png",
    GEO_LESSONS_ALL: "/images/rocks/gneiss.png",
    DED_FIRST_LOGIN: icon("calendar"),
    DED_STREAK_3: icon("fire"),
    DED_STREAK_7: `${BOOK}/UI_TravelBook_IconEnergy01d.png`,
    DED_STREAK_30: `${BOOK}/UI_TravelBook_IconEnergy01g.png`,
    DED_SHIELD: icon("shield"),
    DED_LEVEL_5: icon("star"),
    DED_LEVEL_10: icon("crown"),
    DED_FIRST_MEDAL: icon("medalBronze"),
};

export function advancementIcon(code: string): string {
    return ICONS[code] ?? `${BOOK}/UI_TravelBook_IconStar01a.png`;
}

export const TAB_ICONS: Record<AdvancementTab, string> = {
    EXPLORER: icon("pin"),
    NATURALIST: "/images/crops/tea-leaves.png",
    GEOLOGIST: "/images/ores/copper.png",
    DEDICATION: icon("fire"),
};
