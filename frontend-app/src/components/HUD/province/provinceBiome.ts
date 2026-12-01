import { BIOME_BADGES } from '../skin/uiSkin';

export type ProvinceBiome = 'coastal' | 'mountain' | 'delta' | 'heritage';

export interface BiomeTheme {
  id: ProvinceBiome;
  badgeSrc: string;
  /** Outer shell border and background tint (opaque >= 95% over the map). */
  borderColor: string;
  panelBg: string;
  footerBg: string;
  footerBorder: string;
  /** Accent colours with WCAG AA >= 4.5:1 contrast on light cards. */
  accentText: string;
  accentBorder: string;
  maiBackdrop: string;
  strataHeaderBg: string;
  strataHeaderHover: string;
  /** Fun icons spawned when the player taps the diorama. */
  tapEmojis: readonly string[];
}

const COASTAL_SLUGS = new Set([
  'khanh-hoa', 'da-nang', 'quang-ninh', 'hai-phong', 'phu-quoc', 'kien-giang',
  'ba-ria-vung-tau', 'binh-thuan', 'ninh-thuan', 'phu-yen', 'binh-dinh', 'quang-ngai',
  'quang-nam', 'quang-tri', 'quang-binh', 'ha-tinh', 'nghe-an', 'thanh-hoa', 'nam-dinh',
  'thai-binh', 'busan', 'incheon', 'ulsan', 'santorini', 'bali', 'cebu', 'okinawa',
  'singapore', 'metro-manila', 'lisbon', 'oslo',
]);

const MOUNTAIN_SLUGS = new Set([
  'lao-cai', 'ha-giang', 'cao-bang', 'lam-dong', 'son-la', 'dien-bien', 'lai-chau',
  'dak-lak', 'dak-nong', 'gia-lai', 'kon-tum', 'lang-son', 'tuyen-quang', 'yen-bai',
  'hoa-binh', 'thai-nguyen', 'bac-kan', 'phu-tho', 'vinh-phuc', 'bac-giang',
  'sapa', 'da-lat', 'ulaanbaatar', 'almaty', 'astana', 'kathmandu', 'zurich', 'bern',
]);

const DELTA_SLUGS = new Set([
  'can-tho', 'an-giang', 'dong-thap', 'vinh-long', 'ca-mau', 'ben-tre', 'tra-vinh',
  'soc-trang', 'hau-giang', 'long-an', 'tien-giang', 'bac-lieu', 'hue', 'thua-thien-hue',
  'ninh-binh', 'hung-yen', 'hai-duong', 'bac-ninh', 'tay-ninh', 'dong-nai', 'binh-duong',
  'binh-phuoc', 'bangkok', 'phnom-penh', 'dhaka',
]);

const HERITAGE_SLUGS = new Set([
  'ha-noi', 'tp-ho-chi-minh', 'tokyo', 'seoul', 'beijing', 'shanghai', 'london',
  'berlin', 'paris', 'vienna', 'delhi', 'kuala-lumpur', 'jakarta', 'sejong',
]);

export const BIOME_THEMES: Record<ProvinceBiome, BiomeTheme> = {
  coastal: {
    id: 'coastal',
    badgeSrc: BIOME_BADGES.coastal,
    borderColor: '#0c4a6e',
    panelBg: '#f0f9ff',
    footerBg: '#e0f2fe',
    footerBorder: '#7dd3fc',
    accentText: '#0369a1',
    accentBorder: '#7dd3fc',
    maiBackdrop: 'linear-gradient(180deg, #fef3c7 0%, #bae6fd 100%)',
    strataHeaderBg: '#0c4a6e',
    strataHeaderHover: '#075985',
    tapEmojis: ['🐚', '✨', '🌊', '⭐'],
  },
  mountain: {
    id: 'mountain',
    badgeSrc: BIOME_BADGES.mountain,
    borderColor: '#14532d',
    panelBg: '#f2fbf5',
    footerBg: '#dcfce7',
    footerBorder: '#86efac',
    accentText: '#15803d',
    accentBorder: '#86efac',
    maiBackdrop: 'linear-gradient(180deg, #fef9c3 0%, #bbf7d0 100%)',
    strataHeaderBg: '#14532d',
    strataHeaderHover: '#166534',
    tapEmojis: ['🍃', '✨', '⛰️', '⭐'],
  },
  delta: {
    id: 'delta',
    badgeSrc: BIOME_BADGES.delta,
    borderColor: '#115e59',
    panelBg: '#f0fdfa',
    footerBg: '#ccfbf1',
    footerBorder: '#5eead4',
    accentText: '#0f766e',
    accentBorder: '#5eead4',
    maiBackdrop: 'linear-gradient(180deg, #fef3c7 0%, #99f6e4 100%)',
    strataHeaderBg: '#115e59',
    strataHeaderHover: '#0f766e',
    tapEmojis: ['🪷', '✨', '💧', '⭐'],
  },
  heritage: {
    id: 'heritage',
    badgeSrc: BIOME_BADGES.heritage,
    borderColor: '#4c1d95',
    panelBg: '#faf7ff',
    footerBg: '#ede9fe',
    footerBorder: '#c4b5fd',
    accentText: '#5b21b6',
    accentBorder: '#c4b5fd',
    maiBackdrop: 'linear-gradient(180deg, #fef3c7 0%, #ddd6fe 100%)',
    strataHeaderBg: '#3b0764',
    strataHeaderHover: '#581c87',
    tapEmojis: ['🌸', '✨', '🏮', '⭐'],
  },
};

/**
 * Picks a living biome theme for any province using slug tables, then text hints
 * from titles/description, and finally a deterministic fallback so every province feels alive.
 */
export function resolveProvinceBiome(
  slug: string,
  isCity: boolean,
  hintText = ''
): ProvinceBiome {
  const lower = slug.toLowerCase();
  if (COASTAL_SLUGS.has(lower)) return 'coastal';
  if (MOUNTAIN_SLUGS.has(lower)) return 'mountain';
  if (DELTA_SLUGS.has(lower)) return 'delta';
  if (HERITAGE_SLUGS.has(lower)) return 'heritage';

  const text = hintText.toLowerCase();
  if (/(biển|vịnh|đảo|coast|bay|island|beach|sea|ocean|port)/.test(text)) return 'coastal';
  if (/(núi|cao nguyên|đèo|rừng|mountain|highland|peak|karst|volcan|alpine)/.test(text)) return 'mountain';
  if (/(sông|đồng bằng|mê kông|cửu long|sen|delta|river|mekong|lotus|canal)/.test(text)) return 'delta';

  if (isCity) return 'heritage';

  // Deterministic variety for abroad provinces without explicit text hints.
  const biomes: ProvinceBiome[] = ['coastal', 'mountain', 'delta', 'heritage'];
  let hash = 0;
  for (let i = 0; i < lower.length; i++) hash = (hash * 31 + lower.charCodeAt(i)) >>> 0;
  return biomes[hash % biomes.length];
}
