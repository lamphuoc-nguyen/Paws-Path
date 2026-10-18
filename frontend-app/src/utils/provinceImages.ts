// Maps province slug keywords to curated Unsplash landscape photos.
// Then a photo of the province's country, then a generic landscape.
export const PROVINCE_IMAGES: { keywords: string[]; url: string }[] = [
  {
    keywords: ['ha-noi', 'hanoi'],
    url: 'https://images.unsplash.com/photo-1555921015-5532091f6026?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['ho-chi-minh', 'saigon', 'tp-ho-chi-minh'],
    url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['da-nang', 'danang'],
    url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['ha-long', 'halong', 'quang-ninh'],
    url: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['hoi-an', 'quang-nam'],
    url: 'https://images.unsplash.com/photo-1509803874385-db7c23652552?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['mekong', 'can-tho', 'an-giang', 'dong-thap'],
    url: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['sapa', 'lao-cai'],
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['phu-quoc', 'kien-giang'],
    url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
  },
];

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

/** One photo per country slug, for provinces abroad that have no photo of their own. */
export const COUNTRY_IMAGES: Record<string, string> = {
  austria: unsplash('1597086831879-756db15e81d3'), // Hallstatt
  bangladesh: unsplash('1645383595754-4f829c74ef77'), // boats on the river plain
  brunei: unsplash('1709808971463-270bae12b837'), // mosque in Bandar Seri Begawan
  cambodia: unsplash('1566706546199-a93ba33ce9f7'), // Angkor Wat
  china: unsplash('1508804185872-d7badad00f7d'), // Great Wall
  france: unsplash('1502602898657-3e91760cbb34'), // Eiffel Tower
  germany: unsplash('1557067175-db3159d938ac'), // Neuschwanstein
  greece: unsplash('1570077188670-e3a8d69ac5ff'), // Santorini
  india: unsplash('1564507592333-c60657eea523'), // Taj Mahal
  indonesia: unsplash('1555400038-63f5ba517a47'), // Bali rice terraces
  iran: unsplash('1687902594475-28b03f9f3b7d'), // Isfahan
  italy: unsplash('1518098268026-4e89f1a2cd8e'), // Tuscany
  japan: unsplash('1578637387939-43c525550085'), // Mount Fuji
  kazakhstan: unsplash('1727527667362-87ed862d6c87'), // mountains
  laos: unsplash('1676786546038-be5ac9caddb5'), // Kuang Si Falls
  malaysia: unsplash('1472017053394-b29fded587cd'), // Petronas Towers
  mongolia: unsplash('1575415868394-e3b78f3e9b3f'), // gers on the steppe
  myanmar: unsplash('1583257242616-b4c5a5dee7d0'), // Bagan
  nepal: unsplash('1544735716-392fe2489ffa'), // Himalaya
  netherlands: unsplash('1595698251407-8e7e3030a715'), // Kinderdijk windmills
  norway: unsplash('1663428520845-056989f8a664'), // fishing village
  pakistan: unsplash('1514558427911-8e293bebf18c'), // Hunza Valley
  philippines: unsplash('1531761535209-180857e963b9'), // El Nido
  poland: unsplash('1783441813891-9009960b5130'), // Wawel Castle
  portugal: unsplash('1585208798174-6cedd86e019a'), // Lisbon tram
  'saudi-arabia': unsplash('1681419671941-aa9bc9df0bfb'), // AlUla
  singapore: unsplash('1525625293386-3f8f99389edd'), // Marina Bay
  'south-korea': unsplash('1638964663550-e2123ac8900b'), // Gyeongbokgung
  spain: unsplash('1620677368158-32b1293fac36'), // Alhambra
  'sri-lanka': unsplash('1612862862126-865765df2ded'), // Sigiriya
  switzerland: unsplash('1595090947130-23c5948a2993'), // Matterhorn
  thailand: unsplash('1534008897995-27a23e859048'), // Maya Bay
  'timor-leste': unsplash('1707445305630-5962c1e9e1e9'), // coast
  'united-kingdom': unsplash('1486299267070-83823f5448dd'), // Big Ben
};

export const DEFAULT_PROVINCE_IMAGE =
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80';

/** Shown when a remote photo fails to load (an Unsplash photo can be taken down at any time). */
export const OFFLINE_PROVINCE_IMAGE = '/images/geology/background.png';

// Define all local province images from the public directory directly to avoid Vite build errors
const localImages = [
  '/images/provinces/an-giang.webp',
  '/images/provinces/bac-ninh1.webp',
  '/images/provinces/bac-ninh2.webp',
  '/images/provinces/bac-ninh3.webp',
  '/images/provinces/ca-mau.webp',
  '/images/provinces/can-tho.webp',
  '/images/provinces/cao-bang1.webp',
  '/images/provinces/cao-bang2.webp',
  '/images/provinces/da-nang.webp',
  '/images/provinces/dak-lak.webp',
  '/images/provinces/dien-bien1.webp',
  '/images/provinces/dien-bien2.webp',
  '/images/provinces/dong-nai.webp',
  '/images/provinces/dong-thap.webp',
  '/images/provinces/gia-lai.webp',
  '/images/provinces/ha-noi1.webp',
  '/images/provinces/ha-noi2.webp',
  '/images/provinces/ha-tinh1.webp',
  '/images/provinces/ha-tinh2.webp',
  '/images/provinces/hai-phong1.webp',
  '/images/provinces/hai-phong2.webp',
  '/images/provinces/hue.webp',
  '/images/provinces/hung-yen1.webp',
  '/images/provinces/hung-yen2.webp',
  '/images/provinces/khanh-hoa.webp',
  '/images/provinces/lai-chau1.webp',
  '/images/provinces/lai-chau2.webp',
  '/images/provinces/lai-chau3.webp',
  '/images/provinces/lam-dong.webp',
  '/images/provinces/lang-son1.webp',
  '/images/provinces/lang-son2.webp',
  '/images/provinces/lao-cai1.webp',
  '/images/provinces/lao-cai2.webp',
  '/images/provinces/lao-cai3.webp',
  '/images/provinces/nghe-an1.webp',
  '/images/provinces/nghe-an2.webp',
  '/images/provinces/nghe-an3.webp',
  '/images/provinces/ninh-binh1.webp',
  '/images/provinces/ninh-binh2.webp',
  '/images/provinces/phu-tho1.webp',
  '/images/provinces/phu-tho2.webp',
  '/images/provinces/quang-ngai.webp',
  '/images/provinces/quang-ninh1.webp',
  '/images/provinces/quang-ninh2.webp',
  '/images/provinces/quang-tri1.webp',
  '/images/provinces/son-la1.webp',
  '/images/provinces/tay-ninh.webp',
  '/images/provinces/thai-nguyen1.webp',
  '/images/provinces/thai-nguyen2.webp',
  '/images/provinces/thanh-hoa1.webp',
  '/images/provinces/tp-ho-chi-minh.webp',
  '/images/provinces/tuyen-quang1.webp',
  '/images/provinces/tuyen-quang2.webp',
  '/images/provinces/vinh-long.webp'
];

export function getProvinceImages(slug: string, countrySlug?: string | null): string[] {
  const lower = slug.toLowerCase();

  // Find all local images that match the slug (e.g. ha-noi1.jpg matches ha-noi)
  const matchedLocalImages = localImages.filter(imgUrl => {
    // Extract filename without extension and remove numbers at the end
    const filename = imgUrl.split('/').pop()?.split('.')[0] || '';
    const nameWithoutNumber = filename.replace(/\d+$/, '');
    return nameWithoutNumber === lower;
  });

  if (matchedLocalImages.length > 0) {
    return matchedLocalImages;
  }

  // Fallback to Unsplash images if no local images found
  for (const entry of PROVINCE_IMAGES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return [entry.url];
    }
  }

  const countryImage = countrySlug ? COUNTRY_IMAGES[countrySlug] : undefined;
  return [countryImage ?? DEFAULT_PROVINCE_IMAGE];
}
