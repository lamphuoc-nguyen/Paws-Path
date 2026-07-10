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

// Read all files from public/images/provinces
const localImagesGlob = import.meta.glob('/public/images/provinces/*.{jpg,jpeg,png,webp}', { eager: true });
const localImages = Object.keys(localImagesGlob).map(path => path.replace('/public', ''));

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
