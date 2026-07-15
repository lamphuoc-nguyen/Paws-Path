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
  '/images/provinces/an-giang.jpg',
  '/images/provinces/bac-ninh1.jpg',
  '/images/provinces/bac-ninh2.webp',
  '/images/provinces/bac-ninh3.png',
  '/images/provinces/ca-mau.png',
  '/images/provinces/can-tho.jpg',
  '/images/provinces/cao-bang1.jpg',
  '/images/provinces/cao-bang2.jpg',
  '/images/provinces/da-nang.jpg',
  '/images/provinces/dak-lak.jpg',
  '/images/provinces/dien-bien1.webp',
  '/images/provinces/dien-bien2.jpg',
  '/images/provinces/dong-nai.jpg',
  '/images/provinces/dong-thap.jpg',
  '/images/provinces/gia-lai.jpg',
  '/images/provinces/ha-noi1.png',
  '/images/provinces/ha-noi2.jpg',
  '/images/provinces/ha-tinh1.jpg',
  '/images/provinces/ha-tinh2.jpg',
  '/images/provinces/hai-phong1.jpeg',
  '/images/provinces/hai-phong2.jpg',
  '/images/provinces/hue.jpg',
  '/images/provinces/hung-yen1.jpg',
  '/images/provinces/hung-yen2.jpg',
  '/images/provinces/khanh-hoa.jpg',
  '/images/provinces/lai-chau1.jpg',
  '/images/provinces/lai-chau2.jpg',
  '/images/provinces/lai-chau3.png',
  '/images/provinces/lam-dong.jpg',
  '/images/provinces/lang-son1.jpg',
  '/images/provinces/lang-son2.jpg',
  '/images/provinces/lao-cai1.jpg',
  '/images/provinces/lao-cai2.jpg',
  '/images/provinces/lao-cai3.jpg',
  '/images/provinces/nghe-an1.jpg',
  '/images/provinces/nghe-an2.jpg',
  '/images/provinces/nghe-an3.jpg',
  '/images/provinces/ninh-binh1.webp',
  '/images/provinces/ninh-binh2.png',
  '/images/provinces/phu-tho1.jpg',
  '/images/provinces/phu-tho2.png',
  '/images/provinces/quang-ngai.webp',
  '/images/provinces/quang-ninh1.jpg',
  '/images/provinces/quang-ninh2.jpg',
  '/images/provinces/quang-tri1.jpg',
  '/images/provinces/son-la1.jpg',
  '/images/provinces/tay-ninh.jpg',
  '/images/provinces/thai-nguyen1.jpg',
  '/images/provinces/thai-nguyen2.jpg',
  '/images/provinces/thanh-hoa1.jpg',
  '/images/provinces/tp-ho-chi-minh.jpg',
  '/images/provinces/tuyen-quang1.jpg',
  '/images/provinces/tuyen-quang2.jpg',
  '/images/provinces/vinh-long.jpg'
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
