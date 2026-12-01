/**
 * Cultural wardrobe & postcard theme catalog for Mai (NPCDialogueBox).
 *
 * Maps every interactive country ISO code in config/mapConfig.ts to Mai's cultural
 * chibi outfit (10 distinct outfits sharing Mai's exact chibi model), postcard woven
 * accent ribbon, city postmark watermark, and floating petal/sparkle motif.
 * All image paths live here so JSX never hard-codes public paths (ui-rules.md 2.3).
 */

export type MaiOutfitId =
  | 'aodai'
  | 'kimono'
  | 'hanbok'
  | 'hanfu'
  | 'chutthai'
  | 'kebaya'
  | 'sari'
  | 'silkroad'
  | 'paris'
  | 'nordic';

export type CulturalMotif = 'lotus' | 'sakura' | 'hibiscus' | 'star' | 'sun';

export interface CountryCultureTheme {
  outfitId: MaiOutfitId;
  /** Key under npc:outfits.<outfitKey> for localized outfit name. */
  outfitKey: MaiOutfitId;
  flag: string;
  city: string;
  accent: string;
  accentDark: string;
  gold: string;
  motif: CulturalMotif;
}

/** Animated Vietnam Áo Dài talk/emotion sprites (CHIBI_1..7). */
export const MAI_BASE_SPRITE = (frame: string | number): string => `/images/AI/CHIBI_${frame}.png`;

/** Pre-extracted transparent 512×512 head sprites for Mai's articulated rig (zero flat-PNG slicing). */
export const MAI_AODAI_HEAD = (frame: string | number): string => `/images/AI/heads/aodai-${frame}.png`;

export const MAI_CULTURAL_HEAD: Record<Exclude<MaiOutfitId, 'aodai'>, string> = {
  kimono: '/images/AI/heads/kimono.png',
  hanbok: '/images/AI/heads/hanbok.png',
  paris: '/images/AI/heads/paris.png',
  hanfu: '/images/AI/heads/base.png',
  chutthai: '/images/AI/heads/base.png',
  kebaya: '/images/AI/heads/base.png',
  sari: '/images/AI/heads/base.png',
  silkroad: '/images/AI/heads/base.png',
  nordic: '/images/AI/heads/base.png',
};

/** Clean blank-face head sprites (eyes/mouth removed to exact skin) so SVG emotes never overlap printed eyes. */
export const MAI_CULTURAL_HEAD_BLANK: Record<Exclude<MaiOutfitId, 'aodai'>, string> = {
  kimono: '/images/AI/heads/kimono-blank.png',
  hanbok: '/images/AI/heads/hanbok-blank.png',
  paris: '/images/AI/heads/paris-blank.png',
  hanfu: '/images/AI/heads/base-blank.png',
  chutthai: '/images/AI/heads/base-blank.png',
  kebaya: '/images/AI/heads/base-blank.png',
  sari: '/images/AI/heads/base-blank.png',
  silkroad: '/images/AI/heads/base-blank.png',
  nordic: '/images/AI/heads/base-blank.png',
};

/** Custom cultural outfit full-body sprites (legacy/fallback catalog). */
export const MAI_OUTFIT_SPRITE: Record<Exclude<MaiOutfitId, 'aodai'>, string> = {
  kimono: '/images/AI/outfits/kimono.png',
  hanbok: '/images/AI/outfits/hanbok.png',
  hanfu: '/images/AI/outfits/hanfu.png',
  chutthai: '/images/AI/outfits/chutthai.png',
  kebaya: '/images/AI/outfits/kebaya.png',
  sari: '/images/AI/outfits/sari.png',
  silkroad: '/images/AI/outfits/silkroad.png',
  paris: '/images/AI/outfits/paris.png',
  nordic: '/images/AI/outfits/nordic.png',
};

const COUNTRY_THEMES: Record<string, CountryCultureTheme> = {
  // ── Vietnam (signature animated Áo Dài) ──
  VN: { outfitId: 'aodai', outfitKey: 'aodai', flag: '🇻🇳', city: 'HANOI', accent: '#c0242f', accentDark: '#7d131b', gold: '#e8a829', motif: 'lotus' },

  // ── East Asia ──
  JP: { outfitId: 'kimono', outfitKey: 'kimono', flag: '🇯🇵', city: 'TOKYO', accent: '#d63384', accentDark: '#8e1b55', gold: '#f59e0b', motif: 'sakura' },
  KR: { outfitId: 'hanbok', outfitKey: 'hanbok', flag: '🇰🇷', city: 'SEOUL', accent: '#2563eb', accentDark: '#1e3a8a', gold: '#f43f5e', motif: 'hibiscus' },
  CN: { outfitId: 'hanfu', outfitKey: 'hanfu', flag: '🇨🇳', city: 'BEIJING', accent: '#b91c1c', accentDark: '#7f1d1d', gold: '#f59e0b', motif: 'sun' },

  // ── Mainland Southeast Asia (Chut Thai / Sabai) ──
  TH: { outfitId: 'chutthai', outfitKey: 'chutthai', flag: '🇹🇭', city: 'BANGKOK', accent: '#0f766e', accentDark: '#115e59', gold: '#eab308', motif: 'lotus' },
  LA: { outfitId: 'chutthai', outfitKey: 'chutthai', flag: '🇱🇦', city: 'VIENTIANE', accent: '#0f766e', accentDark: '#134e4a', gold: '#f59e0b', motif: 'lotus' },
  KH: { outfitId: 'chutthai', outfitKey: 'chutthai', flag: '🇰🇭', city: 'PHNOM PENH', accent: '#b45309', accentDark: '#78350f', gold: '#eab308', motif: 'lotus' },
  MM: { outfitId: 'chutthai', outfitKey: 'chutthai', flag: '🇲🇲', city: 'YANGON', accent: '#ca8a04', accentDark: '#854d0e', gold: '#0f766e', motif: 'sun' },

  // ── Maritime Southeast Asia (Kebaya & Batik) ──
  MY: { outfitId: 'kebaya', outfitKey: 'kebaya', flag: '🇲🇾', city: 'KUALA LUMPUR', accent: '#e11d48', accentDark: '#881337', gold: '#eab308', motif: 'hibiscus' },
  ID: { outfitId: 'kebaya', outfitKey: 'kebaya', flag: '🇮🇩', city: 'JAKARTA', accent: '#be123c', accentDark: '#881337', gold: '#f59e0b', motif: 'hibiscus' },
  BN: { outfitId: 'kebaya', outfitKey: 'kebaya', flag: '🇧🇳', city: 'BANDAR', accent: '#ca8a04', accentDark: '#854d0e', gold: '#1e3a8a', motif: 'sun' },
  PH: { outfitId: 'kebaya', outfitKey: 'kebaya', flag: '🇵🇭', city: 'MANILA', accent: '#1d4ed8', accentDark: '#1e3a8a', gold: '#eab308', motif: 'sun' },
  TL: { outfitId: 'kebaya', outfitKey: 'kebaya', flag: '🇹🇱', city: 'DILI', accent: '#b91c1c', accentDark: '#7f1d1d', gold: '#eab308', motif: 'star' },
  SG: { outfitId: 'hanfu', outfitKey: 'hanfu', flag: '🇸🇬', city: 'SINGAPORE', accent: '#dc2626', accentDark: '#991b1b', gold: '#f59e0b', motif: 'star' },

  // ── South Asia (Silk Sari) ──
  IN: { outfitId: 'sari', outfitKey: 'sari', flag: '🇮🇳', city: 'NEW DELHI', accent: '#d97706', accentDark: '#92400e', gold: '#16a34a', motif: 'sun' },
  LK: { outfitId: 'sari', outfitKey: 'sari', flag: '🇱🇰', city: 'COLOMBO', accent: '#b45309', accentDark: '#78350f', gold: '#eab308', motif: 'lotus' },
  NP: { outfitId: 'sari', outfitKey: 'sari', flag: '🇳🇵', city: 'KATHMANDU', accent: '#be123c', accentDark: '#881337', gold: '#f59e0b', motif: 'sun' },
  BD: { outfitId: 'sari', outfitKey: 'sari', flag: '🇧🇩', city: 'DHAKA', accent: '#15803d', accentDark: '#14532d', gold: '#dc2626', motif: 'lotus' },
  PK: { outfitId: 'sari', outfitKey: 'sari', flag: '🇵🇰', city: 'ISLAMABAD', accent: '#15803d', accentDark: '#14532d', gold: '#eab308', motif: 'star' },

  // ── Central & West Asia (Silk Road Deel / Kaftan) ──
  MN: { outfitId: 'silkroad', outfitKey: 'silkroad', flag: '🇲🇳', city: 'ULAANBAATAR', accent: '#0284c7', accentDark: '#075985', gold: '#eab308', motif: 'sun' },
  KZ: { outfitId: 'silkroad', outfitKey: 'silkroad', flag: '🇰🇿', city: 'ASTANA', accent: '#0284c7', accentDark: '#0c4a6e', gold: '#fbbf24', motif: 'sun' },
  IR: { outfitId: 'silkroad', outfitKey: 'silkroad', flag: '🇮🇷', city: 'TEHRAN', accent: '#0f766e', accentDark: '#115e59', gold: '#eab308', motif: 'star' },
  SA: { outfitId: 'silkroad', outfitKey: 'silkroad', flag: '🇸🇦', city: 'RIYADH', accent: '#15803d', accentDark: '#14532d', gold: '#eab308', motif: 'star' },

  // ── Western & Southern Europe (Parisian Beret) ──
  FR: { outfitId: 'paris', outfitKey: 'paris', flag: '🇫🇷', city: 'PARIS', accent: '#1d4ed8', accentDark: '#1e3a8a', gold: '#e11d48', motif: 'star' },
  IT: { outfitId: 'paris', outfitKey: 'paris', flag: '🇮🇹', city: 'ROME', accent: '#15803d', accentDark: '#14532d', gold: '#dc2626', motif: 'star' },
  ES: { outfitId: 'paris', outfitKey: 'paris', flag: '🇪🇸', city: 'MADRID', accent: '#b91c1c', accentDark: '#7f1d1d', gold: '#f59e0b', motif: 'sun' },
  PT: { outfitId: 'paris', outfitKey: 'paris', flag: '🇵🇹', city: 'LISBON', accent: '#15803d', accentDark: '#14532d', gold: '#d97706', motif: 'sun' },
  NL: { outfitId: 'paris', outfitKey: 'paris', flag: '🇳🇱', city: 'AMSTERDAM', accent: '#ea580c', accentDark: '#9a3412', gold: '#2563eb', motif: 'star' },
  GR: { outfitId: 'paris', outfitKey: 'paris', flag: '🇬🇷', city: 'ATHENS', accent: '#0369a1', accentDark: '#0c4a6e', gold: '#38bdf8', motif: 'sun' },

  // ── Northern & Central Europe (Nordic Folk Dress) ──
  GB: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇬🇧', city: 'LONDON', accent: '#1e40af', accentDark: '#172554', gold: '#dc2626', motif: 'star' },
  DE: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇩🇪', city: 'BERLIN', accent: '#b45309', accentDark: '#78350f', gold: '#eab308', motif: 'star' },
  NO: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇳🇴', city: 'OSLO', accent: '#1d4ed8', accentDark: '#1e3a8a', gold: '#dc2626', motif: 'star' },
  PL: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇵🇱', city: 'WARSAW', accent: '#dc2626', accentDark: '#991b1b', gold: '#f59e0b', motif: 'star' },
  CH: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇨🇭', city: 'BERN', accent: '#dc2626', accentDark: '#991b1b', gold: '#f59e0b', motif: 'star' },
  AT: { outfitId: 'nordic', outfitKey: 'nordic', flag: '🇦🇹', city: 'VIENNA', accent: '#be123c', accentDark: '#881337', gold: '#eab308', motif: 'star' },
};

/** Resolves Mai's cultural outfit and postcard styling for the active country ISO code. */
export function resolveCultureTheme(iso: string | null | undefined): CountryCultureTheme {
  const code = iso?.toUpperCase() ?? '';
  return COUNTRY_THEMES[code] ?? COUNTRY_THEMES.VN;
}

/** Returns the active chibi sprite URL for Mai based on her cultural outfit and animation frame. */
export function resolveMaiSprite(outfitId: MaiOutfitId, baseFrame: string | number): string {
  if (outfitId === 'aodai') return MAI_BASE_SPRITE(baseFrame);
  return MAI_OUTFIT_SPRITE[outfitId];
}
