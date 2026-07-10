-- =============================================================================
-- V15__add_province_content_and_titles.sql
-- Adds per-province rich content and a reusable title/badge system.
-- Follows the lu_species/geo_species junction-table pattern.
-- =============================================================================

-- ── Part 1: Add content columns to provinces ──────────────────────────────────

ALTER TABLE provinces
    ADD COLUMN IF NOT EXISTS description      TEXT,
    ADD COLUMN IF NOT EXISTS fun_facts        TEXT[],
    ADD COLUMN IF NOT EXISTS former_provinces TEXT[];

-- ── Part 2: Lookup table for reusable title badges ───────────────────────────

CREATE TABLE lu_titles (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(255) NOT NULL,
    icon        VARCHAR(10),
    description TEXT
);

-- ── Part 3: Junction table — mirrors geo_species/geo_minerals pattern ─────────

CREATE TABLE geo_province_titles (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL DEFAULT 'PROVINCE',
    target_id   UUID NOT NULL,
    title_id    UUID NOT NULL REFERENCES lu_titles(id),
    UNIQUE (target_type, target_id, title_id)
);

CREATE INDEX idx_geo_province_titles_target ON geo_province_titles(target_type, target_id);

-- ── Part 4: Seed lu_titles (fixed UUIDs for stable FK mapping) ───────────────

INSERT INTO lu_titles (id, name, icon, description) VALUES
    ('b1000000-0000-0000-0000-000000000001', 'Coal Capital of Vietnam',  '⛏️',
     'Home to the Quang Ninh anthracite coal basin, the dominant source of the country''s coal production.'),
    ('b1000000-0000-0000-0000-000000000002', 'Coffee Capital of Vietnam','☕',
     'Centered on Buon Ma Thuot, historically the heart of Vietnam''s coffee industry and the world''s second-largest robusta coffee producer.'),
    ('b1000000-0000-0000-0000-000000000003', 'Bauxite Powerhouse',       '💎',
     'Part of the Central Highlands bauxite belt, holding some of the largest aluminum ore reserves in Southeast Asia.'),
    ('b1000000-0000-0000-0000-000000000004', 'UNESCO Heritage Capital',  '🏛️',
     'Home to a former imperial capital and UNESCO World Heritage-listed monuments.'),
    ('b1000000-0000-0000-0000-000000000005', 'Rice Basket of the South', '🌾',
     'Located in the Mekong Delta, one of the most productive rice-growing regions in the world.'),
    ('b1000000-0000-0000-0000-000000000006', 'Titanium Sand Capital',   '⛰️',
     'Holds the largest titanium-zircon mineral sand reserves in Vietnam, concentrated along its coastal dunes.'),
    ('b1000000-0000-0000-0000-000000000007', 'Economic Powerhouse',      '🏙️',
     'The country''s largest economic hub and most populous urban center.'),
    ('b1000000-0000-0000-0000-000000000008', 'Natural Wonder',           '🌊',
     'Home to a UNESCO World Heritage-listed natural landscape.')
ON CONFLICT DO NOTHING;

-- ── Part 5: Seed province content ────────────────────────────────────────────
-- Slugs verified against live DB: SELECT slug, name FROM provinces ORDER BY name;
-- All slugs confirmed 2026-07-10. HCM slug is tp-ho-chi-minh (NOT ho-chi-minh).

UPDATE provinces SET
    description = 'Vietnam''s capital and second-largest city, Ha Noi blends over a thousand years of history with a fast-growing modern economy. Its Old Quarter of narrow streets, French colonial architecture, and centuries-old temples sits alongside a rapidly expanding skyline.',
    fun_facts   = ARRAY[
        'Founded in 1010 as Thang Long ("Ascending Dragon"), making it one of the oldest continuously inhabited capitals in Southeast Asia.',
        'Home to the Temple of Literature, Vietnam''s first national university, founded in 1070.',
        'Hoan Kiem Lake in the city center is tied to a national legend involving a magic sword and a giant turtle.'
    ]
WHERE slug = 'ha-noi';

-- ⚠️  Verified slug: tp-ho-chi-minh (NOT ho-chi-minh — confirmed against live provinces table)
UPDATE provinces SET
    description       = 'Vietnam''s largest city and primary economic engine, Ho Chi Minh City (formerly Saigon) merged with Ba Ria-Vung Tau and Binh Duong in the 2025 administrative reorganization, combining the country''s financial capital with major industrial zones and coastal port access.',
    fun_facts         = ARRAY[
        'Known as Saigon until 1976, when it was renamed after Ho Chi Minh following reunification.',
        'Generates a disproportionately large share of Vietnam''s GDP relative to its population.',
        'The Cu Chi tunnel network, used during the Vietnam War, lies within the greater metro area.'
    ],
    former_provinces  = ARRAY['Ho Chi Minh City', 'Ba Ria - Vung Tau', 'Binh Duong']
WHERE slug = 'tp-ho-chi-minh';

UPDATE provinces SET
    description      = 'Merged with Quang Nam in 2025, Da Nang now spans a major coastal port city and the historic river town of Hoi An, combining modern beach tourism with centuries-old trading heritage.',
    fun_facts        = ARRAY[
        'Hoi An''s Ancient Town is a UNESCO World Heritage Site, preserved largely intact since the 15th–19th century as a trading port.',
        'The Marble Mountains, a cluster of five limestone hills, sit just outside Da Nang city.',
        'Da Nang''s Dragon Bridge breathes real fire and water on weekend nights.'
    ],
    former_provinces = ARRAY['Da Nang', 'Quang Nam']
WHERE slug = 'da-nang';

UPDATE provinces SET
    description = 'Unchanged in the 2025 merger, Thua Thien Hue (now simply Hue) was the seat of Vietnam''s last imperial dynasty, the Nguyen Dynasty, and remains the country''s cultural and heritage capital.',
    fun_facts   = ARRAY[
        'The Hue Imperial City is a UNESCO World Heritage Site and was the political capital of Vietnam from 1802 to 1945.',
        'Hue is renowned for its refined imperial cuisine, distinct from other regional Vietnamese cooking styles.',
        'The Perfume River flows through the city, named for the fragrance of flowers that fall into it from orchards upstream in autumn.'
    ]
WHERE slug = 'hue';

UPDATE provinces SET
    description = 'An unchanged province in the 2025 merger, Quang Ninh is home to the overwhelming majority of Vietnam''s coal production and to Ha Long Bay, one of the country''s most iconic natural landmarks.',
    fun_facts   = ARRAY[
        'Ha Long Bay is a UNESCO World Heritage Site, home to nearly 2,000 limestone karst islands and islets.',
        'The Quang Ninh coal basin has been mined since the French colonial era and remains Vietnam''s primary coal-producing region.',
        'Local legend holds that Ha Long Bay''s islands were formed by a dragon that plunged into the sea, carving out the bay with its tail.'
    ]
WHERE slug = 'quang-ninh';

UPDATE provinces SET
    description      = 'Formed from the 2025 merger of Lam Dong, Dak Nong, and Binh Thuan, this province now spans the cool highland resort town of Da Lat, major Central Highlands bauxite reserves, and Vietnam''s largest titanium-zircon coastal sand deposits.',
    fun_facts        = ARRAY[
        'Da Lat, the former provincial capital, was built by French colonists as a hill-station retreat and retains a distinctly European architectural character.',
        'The merged province holds two of the largest single mineral resource concentrations in Vietnam: bauxite in the highlands and titanium sands along the coast.',
        'Former Binh Thuan''s coastline includes Mui Ne, a major destination for kitesurfing and windsurfing due to consistent coastal winds.'
    ],
    former_provinces = ARRAY['Lam Dong', 'Dak Nong', 'Binh Thuan']
WHERE slug = 'lam-dong';

UPDATE provinces SET
    description      = 'Merged with Binh Dinh in 2025, Gia Lai now combines the coffee- and rubber-growing Central Highlands with Binh Dinh''s central coastline, home to Cham-era historical sites and the port city of Quy Nhon.',
    fun_facts        = ARRAY[
        'The Central Highlands region, including Gia Lai, is a major center of Vietnam''s coffee and rubber production.',
        'Former Binh Dinh was historically part of the Champa kingdom, and its territory still holds numerous Cham towers.',
        'Gia Lai is home to significant ethnic minority communities, including the Jarai and Bahnar peoples.'
    ],
    former_provinces = ARRAY['Gia Lai', 'Binh Dinh']
WHERE slug = 'gia-lai';

UPDATE provinces SET
    description      = 'Formed from the 2025 merger of Dak Lak and Phu Yen, this province combines Buon Ma Thuot, the historic heart of Vietnam''s coffee industry, with Phu Yen''s coastline along the South China Sea.',
    fun_facts        = ARRAY[
        'Buon Ma Thuot is widely regarded as the coffee capital of Vietnam, and Vietnam is the world''s second-largest coffee producer overall.',
        'The merged province spans from Central Highlands coffee plateaus down to Phu Yen''s beaches and fishing villages.',
        'Dak Lak is home to Lak Lake, one of the largest natural freshwater lakes in the Central Highlands.'
    ],
    former_provinces = ARRAY['Dak Lak', 'Phu Yen']
WHERE slug = 'dak-lak';

-- ── Part 6: Seed geo_province_titles junction rows ───────────────────────────

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000001'
FROM provinces p WHERE p.slug = 'quang-ninh';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000002'
FROM provinces p WHERE p.slug = 'dak-lak';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000003'
FROM provinces p WHERE p.slug IN ('lam-dong', 'gia-lai');

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000004'
FROM provinces p WHERE p.slug = 'hue';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000006'
FROM provinces p WHERE p.slug = 'lam-dong';

-- ⚠️  Verified slug: tp-ho-chi-minh
INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000007'
FROM provinces p WHERE p.slug = 'tp-ho-chi-minh';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000008'
FROM provinces p WHERE p.slug = 'quang-ninh';
