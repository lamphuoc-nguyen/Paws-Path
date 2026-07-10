-- =====================================================================
-- 3. Insert the 8 Master Minerals into lu_species
-- Using fixed UUIDs (m1... pattern) for stable foreign key mapping
-- =====================================================================
INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
    ('a1000000-0000-0000-0000-000000000001', 'Coal', 'MINERAL', '/images/ores/coal.png', 'High-quality anthracite coal, heavily concentrated in northern basins.'),
    ('a1000000-0000-0000-0000-000000000002', 'Copper', 'MINERAL', '/images/ores/copper.png', 'Copper sulfide ores, often yielding trace precious metals.'),
    ('a1000000-0000-0000-0000-000000000003', 'Gold', 'MINERAL', '/images/ores/gold.png', 'Precious metal found in primary hydrothermal quartz veins and alluvial placers.'),
    ('a1000000-0000-0000-0000-000000000004', 'Iron', 'MINERAL', '/images/ores/iron.png', 'Massive base metal deposits of magnetite and hematite.'),
    ('a1000000-0000-0000-0000-000000000005', 'Silver', 'MINERAL', '/images/ores/silver.png', 'Valuable precious metal often layered in deep hydrothermal veins.'),
    ('a1000000-0000-0000-0000-000000000006', 'Titanium', 'MINERAL', '/images/ores/titanium.png', 'Valuable mineral sands found heavily concentrated along coastal dunes.'),
    ('a1000000-0000-0000-0000-000000000007', 'Zinc', 'MINERAL', '/images/ores/zinc.png', 'Base metal often found alongside lead in northern highland deposits.'),
    ('a1000000-0000-0000-0000-000000000008', 'Bauxite', 'MINERAL', '/images/ores/bauxite.png', 'Red, clay-like aluminum ore found in massive deposits across the Central Highlands.')
ON CONFLICT DO NOTHING;

-- =====================================================================
-- 4. Map Minerals to Provinces (Filtered for the 34 active 2025 slugs)
-- =====================================================================

-- COAL (Northern industrial base — Quang Ninh's anthracite basin is the
-- dominant national source; Thai Nguyen is a smaller secondary source)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000001' FROM provinces p WHERE p.slug IN ('thai-nguyen', 'quang-ninh');

-- COPPER (Northwestern Highlands — Lao Cai's Sin Quyen mine is Vietnam's
-- largest copper deposit)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000002' FROM provinces p WHERE p.slug IN ('son-la', 'lai-chau', 'lao-cai');

-- GOLD (Historical and active mines)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000003' FROM provinces p WHERE p.slug IN ('thai-nguyen', 'thanh-hoa', 'lai-chau');

-- IRON (Massive manufacturing deposits)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000004' FROM provinces p WHERE p.slug IN ('ha-tinh', 'thai-nguyen');

-- SILVER (Associated with base metal veins)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000005' FROM provinces p WHERE p.slug IN ('son-la');

-- TITANIUM (Coastal mineral sands within active provinces — Lam Dong now
-- includes former Binh Thuan, which holds over half of Vietnam's total
-- titanium-zircon sand reserves)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000006' FROM provinces p WHERE p.slug IN ('ha-tinh', 'quang-tri', 'khanh-hoa', 'hue', 'lam-dong');

-- ZINC (Northern base metals)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000007' FROM provinces p WHERE p.slug IN ('tuyen-quang', 'thai-nguyen');

-- BAUXITE (The Central Highlands powerhouse)
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, 'a1000000-0000-0000-0000-000000000008' FROM provinces p WHERE p.slug IN ('lam-dong', 'gia-lai', 'dak-lak');