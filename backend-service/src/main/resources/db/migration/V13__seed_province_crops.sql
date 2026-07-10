-- V13__seed_province_crops.sql
-- Seeds the complete 21-crop agricultural asset pack across the 34 active provinces.

-- 1. Insert the 21 Master Crops into lu_species
-- Using fixed UUIDs to ensure stable foreign key mapping below
INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
    ('c1000000-0000-0000-0000-000000000001', 'Black Pepper', 'FLORA', '/images/crops/black-pepper.png', 'A climbing vine producing pungent peppercorns.'),
    ('c1000000-0000-0000-0000-000000000002', 'Cashew Nut', 'FLORA', '/images/crops/cashew-nut.png', 'A tropical evergreen tree producing cashew seeds and apples.'),
    ('c1000000-0000-0000-0000-000000000003', 'Cassava', 'FLORA', '/images/crops/cassava.png', 'A hardy root vegetable highly resilient to drought.'),
    ('c1000000-0000-0000-0000-000000000004', 'Fruit Orchards', 'FLORA', '/images/crops/cherry-tree.png', 'Mixed temperate and sub-tropical orchard fruit.'),
    ('c1000000-0000-0000-0000-000000000005', 'Coffee Plant', 'FLORA', '/images/crops/coffee-plant.png', 'A high-value industrial crop that thrives in basaltic soils.'),
    ('c1000000-0000-0000-0000-000000000006', 'Maize / Corn', 'FLORA', '/images/crops/corn.png', 'A staple cereal grain grown extensively in mountainous and central regions.'),
    ('c1000000-0000-0000-0000-000000000007', 'Dragonfruit', 'FLORA', '/images/crops/dragonfruit.png', 'A climbing cactus fruit thriving in sunny, coastal and suburban climates.'),
    ('c1000000-0000-0000-0000-000000000008', 'Durian', 'FLORA', '/images/crops/durian.png', 'The king of fruits, requiring fertile southern and highland soils.'),
    ('c1000000-0000-0000-0000-000000000009', 'Mountain Ginseng', 'FLORA', '/images/crops/ginseng-root.png', 'A rare, high-value medicinal root found deep in mountain forests.'),
    ('c1000000-0000-0000-0000-000000000010', 'Green Onion', 'FLORA', '/images/crops/green-onion.png', 'A staple aromatic vegetable grown in rich topsoil.'),
    ('c1000000-0000-0000-0000-000000000011', 'Longan', 'FLORA', '/images/crops/longan-tree.png', 'A tropical tree producing sweet, translucent fruit.'),
    ('c1000000-0000-0000-0000-000000000012', 'Mango', 'FLORA', '/images/crops/mango.png', 'A resilient tropical fruit tree highly popular across the southern plains.'),
    ('c1000000-0000-0000-0000-000000000013', 'Onion / Garlic', 'FLORA', '/images/crops/onion.png', 'Bulb vegetables cultivated heavily in coastal and delta regions.'),
    ('c1000000-0000-0000-0000-000000000014', 'Citrus / Oranges', 'FLORA', '/images/crops/oranges.png', 'Citrus orchards requiring well-drained soil and abundant sunlight.'),
    ('c1000000-0000-0000-0000-000000000015', 'Palm / Coconut', 'FLORA', '/images/crops/palm.png', 'Palm trees dominating the humid delta coastlines.'),
    ('c1000000-0000-0000-0000-000000000016', 'Pineapple', 'FLORA', '/images/crops/pineapple.png', 'A tropical plant highly resistant to acidic soils.'),
    ('c1000000-0000-0000-0000-000000000017', 'Rambutan', 'FLORA', '/images/crops/rambutan.png', 'A medium-sized tropical tree producing hairy, sweet red fruit.'),
    ('c1000000-0000-0000-0000-000000000018', 'Rubber Tree', 'FLORA', '/images/crops/rubber-tree.png', 'A massive industrial plantation crop tapped for natural latex.'),
    ('c1000000-0000-0000-0000-000000000019', 'Sugarcane', 'FLORA', '/images/crops/sugarcane.png', 'Tall perennial grass grown for sugar production.'),
    ('c1000000-0000-0000-0000-000000000020', 'Tea Leaves', 'FLORA', '/images/crops/tea-leaves.png', 'Cultivated on terraced hillsides in cooler, high-altitude climates.'),
    ('c1000000-0000-0000-0000-000000000021', 'Paddy Rice / Grains', 'FLORA', '/images/crops/wheat.png', 'Staple grain crops cultivated in flooded paddies and rich delta soils.')
ON CONFLICT DO NOTHING;

-- 2. Map Crops to Provinces (Dynamically linked via clean slugs)

-- COFFEE & PEPPER (Central Highlands)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000001' FROM provinces p WHERE p.slug IN ('gia-lai', 'dak-lak', 'quang-tri');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000005' FROM provinces p WHERE p.slug IN ('gia-lai', 'dak-lak', 'lam-dong', 'son-la', 'dien-bien');

-- CASHEW & RUBBER (The Southeast Powerhouses)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000002' FROM provinces p WHERE p.slug IN ('dong-nai', 'dak-lak');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000018' FROM provinces p WHERE p.slug IN ('dong-nai', 'tay-ninh', 'gia-lai');

-- CASSAVA & SUGARCANE & PINEAPPLE
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000003' FROM provinces p WHERE p.slug IN ('tay-ninh', 'thanh-hoa', 'gia-lai', 'phu-tho', 'quang-ngai', 'ha-tinh', 'cao-bang', 'tuyen-quang');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000019' FROM provinces p WHERE p.slug IN ('thanh-hoa', 'tay-ninh', 'phu-tho');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000016' FROM provinces p WHERE p.slug IN ('thanh-hoa', 'ninh-binh');

-- TROPICAL FRUITS (Durian, Mango, Rambutan, Dragonfruit, Longan)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000007' FROM provinces p WHERE p.slug IN ('ho-chi-minh', 'dong-nai');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000008' FROM provinces p WHERE p.slug IN ('dak-lak', 'dong-nai');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000011' FROM provinces p WHERE p.slug IN ('hung-yen', 'son-la');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000012' FROM provinces p WHERE p.slug IN ('dong-thap', 'an-giang', 'dong-nai', 'son-la');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000017' FROM provinces p WHERE p.slug IN ('dong-nai', 'vinh-long');

-- CITRUS & ORCHARDS
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000004' FROM provinces p WHERE p.slug IN ('khanh-hoa', 'quang-ngai', 'da-nang', 'hue');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000014' FROM provinces p WHERE p.slug IN ('nghe-an', 'ha-tinh');

-- MOUNTAIN SPECIALTIES (Tea, Ginseng, Corn)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000006' FROM provinces p WHERE p.slug IN ('son-la', 'nghe-an', 'ha-tinh', 'phu-tho');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000009' FROM provinces p WHERE p.slug IN ('lai-chau', 'lam-dong');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000020' FROM provinces p WHERE p.slug IN ('thai-nguyen', 'lam-dong', 'son-la', 'lai-chau');

-- STAPLES (Wheat/Rice, Palm/Coconut, Onions)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000021' FROM provinces p WHERE p.slug IN ('an-giang', 'dong-thap', 'can-tho', 'vinh-long', 'ca-mau', 'ha-noi', 'hai-phong', 'bac-ninh', 'thai-nguyen', 'thanh-hoa', 'nghe-an');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000015' FROM provinces p WHERE p.slug IN ('vinh-long', 'ca-mau', 'can-tho', 'ho-chi-minh');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000010' FROM provinces p WHERE p.slug IN ('ha-noi', 'ninh-binh', 'ho-chi-minh');
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'c1000000-0000-0000-0000-000000000013' FROM provinces p WHERE p.slug IN ('quang-ngai', 'hai-phong', 'lam-dong');

