/**
 * Continent of each country with a landmark, used to group passport stamps. Generated from
 * public/data/ne_50m_admin_0_countries.json (CONTINENT; the Americas merged) plus hand-placed
 * small island states that file lacks. Russia is grouped with Europe, Turkey and Cyprus with Asia.
 */
export const REGIONS = ["asia", "europe", "africa", "americas", "oceania"] as const;
export type Region = (typeof REGIONS)[number];

export const COUNTRY_REGION: Record<string, Region> = {
    // asia
    AE: "asia", AF: "asia", AM: "asia", AZ: "asia", BD: "asia", BH: "asia", BN: "asia", BT: "asia", CN: "asia", CY: "asia",
    GE: "asia", ID: "asia", IL: "asia", IN: "asia", IQ: "asia", IR: "asia", JO: "asia", JP: "asia", KG: "asia", KH: "asia",
    KP: "asia", KR: "asia", KW: "asia", KZ: "asia", LA: "asia", LB: "asia", LK: "asia", MM: "asia", MN: "asia", MV: "asia",
    MY: "asia", NP: "asia", OM: "asia", PH: "asia", PK: "asia", PS: "asia", QA: "asia", SA: "asia", SG: "asia", SY: "asia",
    TH: "asia", TJ: "asia", TL: "asia", TM: "asia", TR: "asia", UZ: "asia", VN: "asia", YE: "asia",
    // europe
    AD: "europe", AL: "europe", AT: "europe", BA: "europe", BE: "europe", BG: "europe", BY: "europe", CH: "europe", CZ: "europe", DE: "europe",
    DK: "europe", EE: "europe", ES: "europe", FI: "europe", FR: "europe", GB: "europe", GR: "europe", HR: "europe", HU: "europe", IE: "europe",
    IS: "europe", IT: "europe", LI: "europe", LT: "europe", LU: "europe", LV: "europe", MC: "europe", MD: "europe", ME: "europe", MK: "europe",
    MT: "europe", NL: "europe", NO: "europe", PL: "europe", PT: "europe", RO: "europe", RS: "europe", RU: "europe", SE: "europe", SI: "europe",
    SK: "europe", SM: "europe", UA: "europe", VA: "europe",
    // africa
    AO: "africa", BF: "africa", BI: "africa", BJ: "africa", BW: "africa", CD: "africa", CF: "africa", CG: "africa", CI: "africa", CM: "africa",
    CV: "africa", DJ: "africa", DZ: "africa", EG: "africa", ER: "africa", ET: "africa", GA: "africa", GH: "africa", GM: "africa", GN: "africa",
    GQ: "africa", GW: "africa", KE: "africa", KM: "africa", LR: "africa", LS: "africa", LY: "africa", MA: "africa", MG: "africa", ML: "africa",
    MR: "africa", MU: "africa", MW: "africa", MZ: "africa", NA: "africa", NE: "africa", NG: "africa", RW: "africa", SC: "africa", SD: "africa",
    SL: "africa", SN: "africa", SO: "africa", SS: "africa", ST: "africa", SZ: "africa", TD: "africa", TG: "africa", TN: "africa", TZ: "africa",
    UG: "africa", ZA: "africa", ZM: "africa", ZW: "africa",
    // americas
    AG: "americas", AR: "americas", BB: "americas", BO: "americas", BR: "americas", BS: "americas", BZ: "americas", CA: "americas", CL: "americas", CO: "americas",
    CR: "americas", CU: "americas", DM: "americas", DO: "americas", EC: "americas", GD: "americas", GT: "americas", GY: "americas", HN: "americas", HT: "americas",
    JM: "americas", KN: "americas", LC: "americas", MX: "americas", NI: "americas", PA: "americas", PE: "americas", PY: "americas", SR: "americas", SV: "americas",
    TT: "americas", US: "americas", UY: "americas", VC: "americas", VE: "americas",
    // oceania
    AU: "oceania", FJ: "oceania", FM: "oceania", KI: "oceania", MH: "oceania", NR: "oceania", NZ: "oceania", PG: "oceania", PW: "oceania", SB: "oceania",
    TO: "oceania", TV: "oceania", VU: "oceania", WS: "oceania",
};
