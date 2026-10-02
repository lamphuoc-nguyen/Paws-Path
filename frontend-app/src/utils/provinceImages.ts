// Maps province slug keywords to curated Unsplash landscape photos.
// Falls back to a generic Vietnamese landscape if no keyword matches.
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
    url: 'https://images.unsplash.com/photo-1573528651618-7e69d1218f29?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['hoi-an', 'quang-nam'],
    url: 'https://images.unsplash.com/photo-1509803874385-db7c23652552?auto=format&fit=crop&w=800&q=80',
  },
  {
    keywords: ['hue', 'thua-thien'],
    url: 'https://images.unsplash.com/photo-1569288063643-5d29ad53df36?auto=format&fit=crop&w=800&q=80',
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

export const DEFAULT_PROVINCE_IMAGE =
  'https://images.unsplash.com/photo-1506744626753-140733630f46?auto=format&fit=crop&w=800&q=80';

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

export function getProvinceImages(slug: string): string[] {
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

  return [DEFAULT_PROVINCE_IMAGE];
}
