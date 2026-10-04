-- V43__province_regions.sql
-- Vietnam's provinces grouped by natural region (delta, highlands, karst, coast, mountains): the same
-- grouping as the province cross-section's looks (frontend config/crossSectionThemes.ts) and the
-- globe's Regions view. Memory Quiz asks which region a province is in (skill PLC.3 in docs/skills-map.md).

CREATE TABLE IF NOT EXISTS regions (
    code     VARCHAR(20)  NOT NULL,
    name_en  VARCHAR(60)  NOT NULL,
    name_vi  VARCHAR(60)  NOT NULL,
    soil_en  VARCHAR(160) NOT NULL,
    soil_vi  VARCHAR(160) NOT NULL,
    CONSTRAINT pk_regions PRIMARY KEY (code)
);

INSERT INTO regions (code, name_en, name_vi, soil_en, soil_vi) VALUES
    ('DELTA',     'River delta',         'Đồng bằng châu thổ', 'flat land covered in rich river mud left by floods',  'đất bằng phẳng, phủ phù sa màu mỡ do lũ bồi đắp'),
    ('HIGHLANDS', 'Highlands',           'Cao nguyên',         'high plateaus of red basalt soil from old volcanoes', 'cao nguyên đất đỏ badan hình thành từ núi lửa cổ'),
    ('KARST',     'Limestone mountains', 'Núi đá vôi',         'steep limestone towers with thin soil and red clay',  'núi đá vôi dốc đứng, đất mỏng và sét đỏ'),
    ('COAST',     'Coast',               'Duyên hải',          'a long strip of sandy land between the hills and the sea', 'dải đất cát dài nằm giữa đồi núi và biển'),
    ('MOUNTAINS', 'Northern mountains',  'Núi phía Bắc',       'tall mountains and hills with yellow-red soil',      'núi cao và đồi với đất feralit vàng đỏ')
ON CONFLICT (code) DO NOTHING;

ALTER TABLE provinces ADD COLUMN IF NOT EXISTS region_code VARCHAR(20) REFERENCES regions (code);

UPDATE provinces SET region_code = 'DELTA' WHERE slug IN
    ('ha-noi', 'hai-phong', 'bac-ninh', 'hung-yen', 'an-giang', 'can-tho', 'ca-mau', 'dong-thap', 'vinh-long',
     'tay-ninh', 'ho-chi-minh', 'tp-ho-chi-minh');
UPDATE provinces SET region_code = 'HIGHLANDS' WHERE slug IN ('gia-lai', 'dak-lak', 'lam-dong', 'dong-nai');
UPDATE provinces SET region_code = 'KARST' WHERE slug IN ('ninh-binh', 'cao-bang', 'lang-son', 'tuyen-quang', 'quang-ninh');
UPDATE provinces SET region_code = 'COAST' WHERE slug IN
    ('thanh-hoa', 'nghe-an', 'ha-tinh', 'quang-tri', 'hue', 'da-nang', 'quang-ngai', 'khanh-hoa');
UPDATE provinces SET region_code = 'MOUNTAINS' WHERE slug IN
    ('lai-chau', 'dien-bien', 'son-la', 'lao-cai', 'phu-tho', 'thai-nguyen');

COMMENT ON TABLE regions IS 'Vùng tự nhiên của Việt Nam (đồng bằng, cao nguyên, núi đá vôi, duyên hải, núi phía Bắc)';
COMMENT ON COLUMN provinces.region_code IS 'Vùng tự nhiên của tỉnh (NULL với tỉnh ngoài Việt Nam)';
