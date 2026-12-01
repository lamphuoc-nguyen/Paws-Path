import { INTERACTIVE_COUNTRIES } from '../../../config/mapConfig';
import type { CountryCultureTheme, MaiOutfitId } from './maiWardrobe';
import { resolveCultureTheme } from './maiWardrobe';

/** Ordered list of all 10 cultural outfits Mai can try on via the Quick Wardrobe Switcher. */
export const MAI_OUTFIT_ORDER: readonly MaiOutfitId[] = [
  'aodai',
  'kimono',
  'hanbok',
  'hanfu',
  'chutthai',
  'kebaya',
  'sari',
  'silkroad',
  'paris',
  'nordic',
];

/** Representative country ISO for each outfit so manual wardrobe swaps carry full postcard colors & motifs. */
const OUTFIT_TO_ISO: Record<MaiOutfitId, string> = {
  aodai: 'VN',
  kimono: 'JP',
  hanbok: 'KR',
  hanfu: 'CN',
  chutthai: 'TH',
  kebaya: 'ID',
  sari: 'IN',
  silkroad: 'MN',
  paris: 'FR',
  nordic: 'NO',
};

export function resolveThemeByOutfit(outfitId: MaiOutfitId): CountryCultureTheme {
  return resolveCultureTheme(OUTFIT_TO_ISO[outfitId]);
}

export interface LocalGreeting {
  /** Friendly phonetic greeting kids can read & say aloud. */
  hello: string;
  /** Friendly phonetic "Thank you" in the country's language. */
  thanks: string;
  /** Emoji flag for the pill. */
  flag: string;
}

/** Local greetings for every interactive country on the globe ("Hello Around the World"). */
export const COUNTRY_GREETINGS: Record<string, LocalGreeting> = {
  VN: { hello: 'Xin chào!', thanks: 'Cảm ơn!', flag: '🇻🇳' },
  JP: { hello: 'Konnichiwa!', thanks: 'Arigatō!', flag: '🇯🇵' },
  KR: { hello: 'Annyeonghaseyo!', thanks: 'Gamsahamnida!', flag: '🇰🇷' },
  CN: { hello: 'Nǐ hǎo!', thanks: 'Xièxie!', flag: '🇨🇳' },
  TH: { hello: 'Sawasdee!', thanks: 'Khob khun!', flag: '🇹🇭' },
  LA: { hello: 'Sabaidee!', thanks: 'Khop chai!', flag: '🇱🇦' },
  KH: { hello: 'Choum reap suor!', thanks: 'Orkun!', flag: '🇰🇭' },
  MM: { hello: 'Mingalaba!', thanks: 'Chay zu tin ba de!', flag: '🇲🇲' },
  MY: { hello: 'Selamat pagi!', thanks: 'Terima kasih!', flag: '🇲🇾' },
  SG: { hello: 'Hello & Xin chào!', thanks: 'Thank you!', flag: '🇸🇬' },
  BN: { hello: 'Salam sejahtera!', thanks: 'Terima kasih!', flag: '🇧🇳' },
  ID: { hello: 'Halo!', thanks: 'Terima kasih!', flag: '🇮🇩' },
  PH: { hello: 'Kumusta!', thanks: 'Salamat!', flag: '🇵🇭' },
  TL: { hello: 'Bondia!', thanks: 'Obrigadu!', flag: '🇹🇱' },
  GB: { hello: 'Hello there!', thanks: 'Cheers!', flag: '🇬🇧' },
  FR: { hello: 'Bonjour!', thanks: 'Merci!', flag: '🇫🇷' },
  DE: { hello: 'Hallo!', thanks: 'Danke!', flag: '🇩🇪' },
  IT: { hello: 'Ciao!', thanks: 'Grazie!', flag: '🇮🇹' },
  ES: { hello: '¡Hola!', thanks: '¡Gracias!', flag: '🇪🇸' },
  PT: { hello: 'Olá!', thanks: 'Obrigado!', flag: '🇵🇹' },
  NL: { hello: 'Hallo!', thanks: 'Dank je wel!', flag: '🇳🇱' },
  CH: { hello: 'Grüezi!', thanks: 'Merci!', flag: '🇨🇭' },
  AT: { hello: 'Servus!', thanks: 'Danke!', flag: '🇦🇹' },
  PL: { hello: 'Cześć!', thanks: 'Dziękuję!', flag: '🇵🇱' },
  GR: { hello: 'Yassou!', thanks: 'Efcharistó!', flag: '🇬🇷' },
  NO: { hello: 'Hei!', thanks: 'Takk!', flag: '🇳🇴' },
  IN: { hello: 'Namaste!', thanks: 'Dhanyavaad!', flag: '🇮🇳' },
  PK: { hello: 'Assalam-o-Alaikum!', thanks: 'Shukriya!', flag: '🇵🇰' },
  BD: { hello: 'Nomoshkar!', thanks: 'Dhonnobad!', flag: '🇧🇩' },
  LK: { hello: 'Ayubowan!', thanks: 'Istuti!', flag: '🇱🇰' },
  NP: { hello: 'Namaste!', thanks: 'Dhanyabaad!', flag: '🇳🇵' },
  MN: { hello: 'Sain bainuu!', thanks: 'Bayarlalaa!', flag: '🇲🇳' },
  KZ: { hello: 'Sälem!', thanks: 'Raqmet!', flag: '🇰🇿' },
  IR: { hello: 'Salām!', thanks: 'Merci!', flag: '🇮🇷' },
  SA: { hello: 'Marhaba!', thanks: 'Shukran!', flag: '🇸🇦' },
};

export function getCountryGreeting(iso: string | null | undefined): LocalGreeting {
  const code = iso?.toUpperCase() ?? '';
  return COUNTRY_GREETINGS[code] ?? { hello: 'Xin chào!', thanks: 'Cảm ơn!', flag: '🌍' };
}

export interface CountryRiddle {
  iso: string;
  /** Translation key suffix under `npc:findGame.riddles.<iso>`. */
  key: string;
}

/** Curated kid-friendly "Find This Country!" riddles mapped to clickable INTERACTIVE_COUNTRIES. */
export const COUNTRY_RIDDLES: readonly CountryRiddle[] = [
  { iso: 'VN', key: 'VN' },
  { iso: 'JP', key: 'JP' },
  { iso: 'KR', key: 'KR' },
  { iso: 'CN', key: 'CN' },
  { iso: 'TH', key: 'TH' },
  { iso: 'ID', key: 'ID' },
  { iso: 'PH', key: 'PH' },
  { iso: 'IN', key: 'IN' },
  { iso: 'NP', key: 'NP' },
  { iso: 'FR', key: 'FR' },
  { iso: 'IT', key: 'IT' },
  { iso: 'GB', key: 'GB' },
  { iso: 'NL', key: 'NL' },
  { iso: 'GR', key: 'GR' },
  { iso: 'NO', key: 'NO' },
  { iso: 'CH', key: 'CH' },
  { iso: 'ES', key: 'ES' },
  { iso: 'DE', key: 'DE' },
];

export type CompassDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface GuessDistanceHint {
  km: number;
  warmth: 'hot' | 'warm' | 'cold';
  direction: CompassDirection;
}

/** Computes approximate great-circle distance & compass direction from a clicked spot to the riddle target. */
export function evaluateCountryGuess(
  guessLng: number,
  guessLat: number,
  targetIso: string,
): GuessDistanceHint {
  const target = INTERACTIVE_COUNTRIES[targetIso];
  if (!target) return { km: 3000, warmth: 'cold', direction: 'E' };
  const [tLng, tLat] = target.coordinates;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(tLat - guessLat);
  const dLng = toRad(tLng - guessLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(guessLat)) * Math.cos(toRad(tLat)) * Math.sin(dLng / 2) ** 2;
  const km = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  const angle = (Math.atan2(tLng - guessLng, tLat - guessLat) * 180) / Math.PI;
  const norm = (angle + 360) % 360;
  const dirs: CompassDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const direction = dirs[Math.round(norm / 45) % 8];

  const warmth = km <= 1400 ? 'hot' : km <= 3600 ? 'warm' : 'cold';
  return { km, warmth, direction };
}
