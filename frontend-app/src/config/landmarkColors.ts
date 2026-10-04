/**
 * Real-life colour of each landmark's main visible material (stone, brick, metal, paint), keyed by
 * Wikidata id. Used to tint the monument's building in the 3D view. Natural sites (lakes, parks,
 * mountains) have no building to tint and are left out.
 */
const LANDMARK_COLORS: Record<string, string> = {
    Q1046548: '#8a8378', // Casa de la Vall — grey stone
    Q12495: '#a9b8c6', // Burj Khalifa — silver glass
    Q192981: '#b98a5e', // Minaret of Jam — baked brick
    Q1435206: '#a0705a', // Nelson's Dockyard — brick
    Q188694: '#b7ab92', // Butrint — limestone ruins
    Q499285: '#8e8478', // Geghard — grey tuff
    Q1408988: '#d8c7a4', // Fortress of São Miguel — ochre walls
    Q831389: '#f1efe9', // Obelisco de Buenos Aires — white
    Q131330: '#f2c14e', // Schönbrunn Palace — Schönbrunn yellow
    Q45178: '#f3f1e8', // Sydney Opera House — white tiles
    Q80499: '#4f7fa8', // Flame Towers — blue glass
    Q188528: '#cfc6b0', // Stari Most — pale limestone
    Q629210: '#d9c9a8', // Garrison Historic Area — coral stone
    Q3351595: '#b9b5ad', // Jatiyo Smriti Soudho — concrete
    Q180901: '#c9ced3', // Atomium — stainless steel
    Q1269931: '#9c5a3c', // Ruins of Loropéni — laterite
    Q43282: '#cfc3a6', // Alexander Nevsky Cathedral — cream stone
    Q740104: '#c9a877', // Qal'at al Bahrain — sandstone
    Q2425839: '#9b4a2c', // Royal Palaces of Abomey — red clay
    Q842921: '#f2efe6', // Omar Ali Saifuddien Mosque — white
    Q61750: '#8c7f6e', // Tiwanaku — andesite
    Q79961: '#d9d7cc', // Christ the Redeemer — soapstone
    Q43079731: '#d6c9a5', // Queen's Staircase — limestone
    Q2209873: '#ece6d8', // Paro Taktsang — whitewashed walls
    Q7797448: '#7a5a3a', // Three Dikgosi Monument — bronze
    Q209643: '#a4472f', // Mir Castle — red brick
    Q1646630: '#c8bfa8', // Xunantunich — limestone
    Q134883: '#bdb8ae', // CN Tower — concrete
    Q63483561: '#a9a59c', // Tour de l'Échangeur — concrete
    Q372647: '#bdb6a6', // Chillon Castle — grey stone
    Q815584: '#e9e3d3', // Basilica of Yamoussoukro — cream
    Q1763364: '#6f6457', // Rapa Nui — volcanic tuff moai
    Q16509753: '#b4ada2', // Reunification Monument — granite
    Q12501: '#9c9484', // Great Wall of China — grey brick
    Q2227269: '#b9b1a2', // Las Lajas Sanctuary — grey stone
    Q1138822: '#e6dcc3', // National Theatre of Costa Rica — cream
    Q1352908: '#e9e4d6', // El Capitolio — white limestone
    Q464913: '#d8cfbd', // Cidade Velha — whitewashed stone
    Q1584818: '#c7a979', // Kolossi Castle — honey limestone
    Q204871: '#7d7466', // Charles Bridge — weathered sandstone
    Q82425: '#d4c4a0', // Brandenburg Gate — sandstone
    Q10856947: '#f1eee6', // Hamoudi Mosque — white
    Q214619: '#56806d', // The Little Mermaid — bronze patina
    Q2983646: '#a8a39a', // Columbus Lighthouse — concrete
    Q3056085: '#cfcac0', // Martyrs Memorial — concrete
    Q1806478: '#c9bda5', // Ciudad Mitad del Mundo — stone
    Q904057: '#a8a294', // Tallinn Town Hall — limestone
    Q37200: '#d2b98b', // Great Pyramid of Giza — limestone
    Q1410651: '#eeeae0', // Fiat Tagliero Building — white
    Q48435: '#c6a982', // Sagrada Família — sandstone
    Q7971367: '#a8664d', // Church of Saint George, Lalibela — red tuff
    Q1292442: '#8f8a80', // Suomenlinna — granite
    Q853256: '#d9826f', // Sri Siva Subramaniya temple — painted pink
    Q846967: '#3f3d3a', // Nan Madol — basalt
    Q243: '#6b5a48', // Eiffel Tower — "Eiffel Tower brown"
    Q41225: '#c9a96a', // Big Ben — honey limestone and gilt
    Q65129375: '#9e9583', // Fort George — stone
    Q1262226: '#a69c84', // Jvari — stone
    Q1254826: '#efece4', // Cape Coast Castle — whitewash
    Q632012: '#e8e2d3', // Arch 22 — cream
    Q254925: '#eceae2', // Grand Mosque of Conakry — white
    Q10288: '#ddd2b8', // Parthenon — Pentelic marble
    Q181172: '#a9a290', // Tikal — limestone
    Q10283638: '#d9cba8', // Fortaleza de São José da Amura — ochre walls
    Q4256302: '#f2f0ea', // St. George's Cathedral, Georgetown — white timber
    Q214827: '#9a9a82', // Copán — green trachyte
    Q322287: '#d8d0bd', // Diocletian's Palace — white limestone
    Q206194: '#8a8072', // Citadelle Laferrière — stone
    Q11819: '#ece6d6', // Hungarian Parliament — white limestone
    Q42798: '#6e6a60', // Borobudur — andesite
    Q1255597: '#8f8b80', // Rock of Cashel — limestone
    Q186312: '#c4a274', // Masada — desert rock
    Q9141: '#f4f1ea', // Taj Mahal — white marble
    Q202927: '#b08a5e', // Ziggurat of Ur — mud brick
    Q1140026: '#e4ded0', // Azadi Tower — white marble
    Q271466: '#d7d6d0', // Hallgrímskirkja — pale concrete
    Q10285: '#cdb995', // Colosseum — travertine
    Q139511996: '#f0ece0', // Devon House — white
    Q5788: '#c47a5a', // Petra — rose sandstone
    Q270983: '#d4af37', // Kinkaku-ji — gold leaf
    Q3272625: '#a65e3e', // Kenyatta International Convention Centre — terracotta
    Q852032: '#b48a62', // Burana Tower — baked brick
    Q43473: '#8c8577', // Angkor Wat — grey sandstone
    Q200521: '#5e5850', // Brimstone Hill Fortress — volcanic stone
    Q321697: '#cfcac0', // Juche Tower — granite
    Q482485: '#b0413e', // Gyeongbokgung — red lacquer
    Q1335640: '#3f6f8f', // Kuwait Towers — blue enamel
    Q804210: '#e9e6dd', // Bayterek — white
    Q1059720: '#d4a72c', // Pha That Luang — gold
    Q1991217: '#c8ac7c', // Temple of Bacchus — golden limestone
    Q694782: '#d6d0c2', // Vaduz Castle — pale stone
    Q272153: '#9a6b4f', // Sigiriya — red rock
    Q2408243: '#b08a62', // Thaba Bosiu — sandstone
    Q1482013: '#a8452f', // Trakai Island Castle — red brick
    Q2714250: '#a49a85', // Bock — sandstone cliffs
    Q337179: '#b2aa9b', // Freedom Monument — granite
    Q191504: '#cbb38a', // Leptis Magna — limestone
    Q41346: '#eae6dc', // Hassan II Mosque — white marble
    Q1779905: '#e9dcc0', // Monte Carlo Casino — cream
    Q2382751: '#c9bfa6', // Old Orhei — limestone
    Q1257434: '#f1efe8', // Ostrog monastery — white
    Q1290337: '#8f7f6c', // Rova of Antananarivo — stone
    Q16888259: '#c7c3ba', // National Archives of the Marshall Islands — concrete
    Q164664: '#a96d50', // Church of St. John at Kaneo — brick and stone
    Q683632: '#a8754a', // Great Mosque of Djenné — mud brick
    Q464535: '#d9a62e', // Shwedagon Pagoda — gold
    Q1165021: '#c5cacf', // Genghis Khan Equestrian Statue — stainless steel
    Q343053: '#d1b98a', // Ħaġar Qim — globigerina limestone
    Q9276: '#5f5c57', // Aapravasi Ghat — basalt
    Q4385992: '#ece7da', // Malé Friday Mosque — coral stone
    Q133734553: '#b08066', // St Peter's Cathedral, Likoma — stone
    Q5859: '#cfc5ab', // Chichen Itza — limestone
    Q83063: '#bfc6cc', // Petronas Towers — stainless steel
    Q754791: '#a65a3a', // Twyfelfontein — red sandstone
    Q1430127: '#ece8dd', // Abuja National Mosque — white
    Q48605: '#f2efe7', // León Cathedral — white
    Q190804: '#9e4a35', // Rijksmuseum — red brick
    Q43280: '#eeeeea', // Oslo Opera House — white marble
    Q889902: '#f0eee8', // Boudhanath — white dome
    Q722125: '#c2c0ba', // Sky Tower — concrete
    Q1548443: '#d8c7a4', // Sultan Qaboos Grand Mosque — sandstone
    Q676203: '#8e8a80', // Machu Picchu — granite
    Q1306513: '#9b9586', // San Agustin Church — adobe stone
    Q330872: '#a5482f', // Badshahi Mosque — red sandstone
    Q18820: '#d9cdb0', // Wawel Castle — cream walls
    Q194504: '#c9bb9a', // Church of the Nativity — limestone
    Q215003: '#e7e0cc', // Belém Tower — lioz limestone
    Q4881995: '#d8d0c0', // Belau National Museum
    Q3298842: '#f0ede4', // Palacio de López — white
    Q1148353: '#e3d6bd', // Museum of Islamic Art — cream limestone
    Q390275: '#e2dccd', // Bran Castle — white walls
    Q1409017: '#b8ad97', // Belgrade Fortress — stone
    Q129846: '#b03a2e', // St. Basil's Cathedral — red brick
    Q6405906: '#cfc6b4', // Kigali Genocide Memorial
    Q27356: '#c48a55', // Hegra — sandstone
    Q16891911: '#d3cdc1', // Guadalcanal American Memorial — stone
    Q456939: '#8c5a3c', // Pyramids of Meroe — sandstone
    Q648483: '#8f3b2b', // Stockholm City Hall — dark red brick
    Q548679: '#9fb3c4', // Marina Bay Sands — glass
    Q2075156: '#d3c9b2', // Ljubljana Castle — pale stone
    Q593311: '#efebe2', // Bratislava Castle — white
    Q2287080: '#a29c8e', // Three Towers of San Marino — stone
    Q470763: '#7c5133', // African Renaissance Monument — bronze
    Q656587: '#9a4f38', // Fort Zeelandia — red brick
    Q27985: '#9a7b5a', // Joya de Cerén — adobe
    Q177549: '#bfae8c', // Krak des Chevaliers — limestone
    Q508040: '#a1714a', // Koutammakou — mud
    Q724970: '#e6e1d5', // Wat Arun — white porcelain
    Q680813: '#8a6a45', // Cristo Rei of Dili — bronze
    Q2564552: '#ece8de', // Arch of Neutrality — white marble
    Q2914326: '#c9a676', // Amphitheatre of El Jem — sandstone
    Q1433433: '#9d978a', // Ha'amonga 'a Maui — coral limestone
    Q12506: '#c88a6e', // Hagia Sophia — terracotta plaster
    Q2568900: '#efece4', // House of Wonders — white
    Q830054: '#efece4', // Saint Sophia Cathedral, Kyiv — white
    Q309426: '#7a5a36', // Kasubi Tombs — thatch
    Q9202: '#5e9c8b', // Statue of Liberty — copper patina
    Q1519373: '#cdbb9a', // Palacio Salvo — beige
    Q1373583: '#c4a272', // Registan — sand brick
    Q12512: '#d8ccb0', // St. Peter's Basilica — travertine
    Q28448431: '#a59a85', // Fort Charlotte — stone
    Q6396914: '#ebe3cf', // Palacio Federal Legislativo — cream
    Q10769129: '#a9382e', // Imperial City of Hue — red lacquer
    Q106913447: '#efebe0', // Robert Louis Stevenson Museum — white
    Q3025692: '#c8a27a', // Dar al-Hajar — rammed earth
    Q2264091: '#cdb38a', // Union Buildings — sandstone
    Q317323: '#7e8186', // Victoria Falls Bridge — steel
    Q209217: '#8d877c', // Great Zimbabwe — granite
};

/** Typical material by kind of landmark, for anything missing from the table above. */
const CATEGORY_COLORS: [RegExp, string][] = [
    [/mosque|minaret/i, '#eeeae0'],
    [/pagoda|stupa|\bwat\b/i, '#d4a72c'],
    [/castle|fort|citadel|rocca/i, '#9e9583'],
    [/cathedral|church|basilica|monastery/i, '#cfc5ae'],
    [/palace|château/i, '#e6dcc3'],
    [/skyscraper|tower/i, '#b6c0c9'],
    [/statue|sculpture/i, '#7a5a3a'],
    [/archaeolog|ruins|ancient|pyramid/i, '#bfae8c'],
    [/temple/i, '#c9b28a'],
];

const DEFAULT_COLOR = '#cbbfa6';

export function landmarkColor(wikidataId: string, categoryEn: string | null): string {
    const known = LANDMARK_COLORS[wikidataId];
    if (known) return known;
    const byCategory = categoryEn ? CATEGORY_COLORS.find(([re]) => re.test(categoryEn)) : undefined;
    return byCategory?.[1] ?? DEFAULT_COLOR;
}
