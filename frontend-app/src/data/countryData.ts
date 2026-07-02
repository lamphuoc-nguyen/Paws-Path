// ─── Type Definitions ──────────────────────────────────────────────────────────

export interface LayerItem {
  name: string;
  type: string;
  icon: string;
  description: string;
}

export interface CountryData {
  id: string;
  name: string;
  coordinates: [number, number]; // [longitude, latitude]
  flag: string;
  layers: {
    surface: LayerItem[];
    soil: LayerItem[];
    bedrock: LayerItem[];
  };
}


// ─── Mock Data: Vietnam ────────────────────────────────────────────────────────

export const VIETNAM_DATA: CountryData = {
  id: 'VN',
  name: 'Vietnam',
  coordinates: [108.2022, 14.0583],
  flag: '🇻🇳',
  layers: {
    // 🌿 SURFACE — Delicacies & Flora visible at ground level
    surface: [
      {
        name: 'Phở',
        type: 'delicacy',
        icon: '🍜',
        description: 'Iconic Vietnamese noodle soup with fragrant broth, rice noodles, and herbs.',
      },
      {
        name: 'Bánh Mì',
        type: 'delicacy',
        icon: '🥖',
        description: 'Crispy French baguette filled with pork, pickled vegetables, and fresh chili.',
      },
      {
        name: 'Gỏi Cuốn',
        type: 'delicacy',
        icon: '🫔',
        description: 'Fresh spring rolls wrapped in rice paper with shrimp, pork, and vermicelli.',
      },
      {
        name: 'Bún Bò Huế',
        type: 'delicacy',
        icon: '🥣',
        description: 'Spicy lemongrass beef noodle soup originating from Huế city.',
      },
      {
        name: 'Lotus',
        type: 'flora',
        icon: '🌸',
        description: "Vietnam's national flower, blooming in ponds and lakes across the country.",
      },
      {
        name: 'Bamboo',
        type: 'flora',
        icon: '🎋',
        description: 'Ubiquitous in Vietnamese culture — used for construction, food, and crafts.',
      },
      {
        name: 'Dragon Fruit',
        type: 'flora',
        icon: '🐉',
        description: "Vietnam is one of the world's top exporters of this vivid tropical fruit.",
      },
    ],

    // 🌱 SOIL — Agricultural crops and farming heritage
    soil: [
      {
        name: 'Coffee',
        type: 'crop',
        icon: '☕',
        description: "Vietnam is the world's 2nd largest coffee producer, famous for Robusta beans.",
      },
      {
        name: 'Rice',
        type: 'crop',
        icon: '🌾',
        description: 'The Mekong Delta is one of the most productive rice-growing regions on Earth.',
      },
      {
        name: 'Pepper',
        type: 'crop',
        icon: '🌶️',
        description: 'Phú Quốc Island and Đắk Lắk produce some of the finest pepper in the world.',
      },
      {
        name: 'Cashew',
        type: 'crop',
        icon: '🥜',
        description: "Vietnam is the world's leading cashew exporter, grown in the southeast.",
      },
      {
        name: 'Red Clay Soil',
        type: 'soil_type',
        icon: '🟤',
        description: 'Laterite soil in the Central Highlands is ideal for coffee and rubber cultivation.',
      },
      {
        name: 'Alluvial Soil',
        type: 'soil_type',
        icon: '🪣',
        description: 'Rich river delta sediment from the Mekong and Red River feeds millions.',
      },
    ],

    // 🪨 BEDROCK — Minerals, ores, and geological features
    bedrock: [
      {
        name: 'Bauxite',
        type: 'ore',
        icon: '🪨',
        description: "Vietnam holds the world's 3rd largest bauxite reserves, mainly in the Central Highlands.",
      },
      {
        name: 'Coal',
        type: 'ore',
        icon: '⚫',
        description: "Quảng Ninh province is the heart of Vietnam's coal mining industry.",
      },
      {
        name: 'Crude Oil',
        type: 'resource',
        icon: '🛢️',
        description: 'Offshore oil fields in the South China Sea, including Bạch Hổ, are major producers.',
      },
      {
        name: 'Titanium',
        type: 'ore',
        icon: '⚙️',
        description: 'Coastal sand dunes contain rich titanium-iron ore deposits along the central coast.',
      },
      {
        name: 'Limestone Karst',
        type: 'geology',
        icon: '🏔️',
        description: 'Ha Long Bay and Phong Nha feature dramatic limestone formations millions of years old.',
      },
      {
        name: 'Tin & Tungsten',
        type: 'ore',
        icon: '🔩',
        description: 'Found in the northern highlands, historically mined since the French colonial era.',
      },
    ],
  },
};
