-- =====================================================================
-- 1. Insert the 7 Master Livestock Animals into lu_species
-- Using fixed UUIDs (f1... pattern for FAUNA) to ensure stable mapping
-- =====================================================================
INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
    ('f1000000-0000-0000-0000-000000000001', 'Domestic Pig', 'FAUNA', '/images/animals/pig.gif', 'A cornerstone of Vietnamese agriculture, heavily farmed in commercial hubs and rural households alike.'),
    ('f1000000-0000-0000-0000-000000000002', 'Dairy Cow', 'FAUNA', '/images/animals/cow.gif', 'Thrives in cool climates and high-tech dairy complexes, providing fresh milk for the domestic market.'),
    ('f1000000-0000-0000-0000-000000000003', 'Water Buffalo', 'FAUNA', '/images/animals/buffalo.png', 'The traditional "tractor of the East," vital for plowing steep terraced fields in mountainous terrain.'),
    ('f1000000-0000-0000-0000-000000000004', 'Poultry (Chicken)', 'FAUNA', '/images/animals/chicken.gif', 'Free-range and commercially farmed chickens, highly valued for both meat and egg production.'),
    ('f1000000-0000-0000-0000-000000000005', 'Mekong Duck', 'FAUNA', '/images/animals/duck.gif', 'Waterfowl perfectly adapted to the flooded paddies and extensive river networks of the southern deltas.'),
    ('f1000000-0000-0000-0000-000000000006', 'Mountain Goat', 'FAUNA', '/images/animals/goat.gif', 'Agile grazers that thrive on the steep, rocky limestone karst landscapes of the north and central coast.'),
    ('f1000000-0000-0000-0000-000000000007', 'Swiftlet (Yến Sào)', 'FAUNA', '/images/animals/swiftlet.png', 'Small birds highly prized for their edible nests, farmed heavily in coastal "bird houses."')
ON CONFLICT DO NOTHING;

-- =====================================================================
-- 2. Map Fauna to Provinces (Using the 34-Province 2025 Slugs)
-- =====================================================================

-- PIGS (Major industrial farming hubs in the Red River & Southeast)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000001' FROM provinces p WHERE p.slug IN ('dong-nai', 'ha-noi', 'bac-ninh', 'thai-nguyen');

-- DAIRY COWS (Cool high-altitude plateaus & mega-farm complexes)
-- Nghe An (TH True Milk), Son La (Moc Chau), Lam Dong (Da Lat)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000002' FROM provinces p WHERE p.slug IN ('nghe-an', 'son-la', 'lam-dong', 'ho-chi-minh');

-- WATER BUFFALO (The rugged Northern mountainous frontier)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000003' FROM provinces p WHERE p.slug IN ('lai-chau', 'dien-bien', 'tuyen-quang', 'cao-bang', 'lang-son');

-- POULTRY / CHICKEN (Widespread, major producers)
-- Bac Ninh (includes Yen The chicken from Bac Giang), Dong Nai
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000004' FROM provinces p WHERE p.slug IN ('bac-ninh', 'dong-nai', 'ha-noi', 'thanh-hoa');

-- DUCKS (The flooded river deltas of the South)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000005' FROM provinces p WHERE p.slug IN ('dong-thap', 'can-tho', 'vinh-long', 'an-giang');

-- MOUNTAIN GOATS & SHEEP (Karst peaks & dry coastal scrublands)
-- Ninh Binh (Famous for Mountain Goats), Khanh Hoa (Includes Ninh Thuan sheep)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000006' FROM provinces p WHERE p.slug IN ('ninh-binh', 'khanh-hoa');

-- SWIFTLET / BIRD NEST (Coastal nesting houses)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'f1000000-0000-0000-0000-000000000007' FROM provinces p WHERE p.slug IN ('khanh-hoa', 'ho-chi-minh', 'quang-ngai');