-- V40__create_quiz_reasons.sql
-- "Why" questions for Memory Quiz (skill LNK.1 in docs/skills-map.md): "Why is coffee such a good
-- fit for Đắk Lắk?". Each crop or farm animal in a province gets one short geographic reason (the
-- right answer) and a sentence explaining it. Wrong options are reasons from another family, so a
-- wrong option never half-fits. Only pairs with a clear geographic reason are listed.

-- The answer buttons. A reason can be used only as a wrong option (no pair points to it).
CREATE TABLE IF NOT EXISTS quiz_reasons (
    code    VARCHAR(30)  NOT NULL,
    family  VARCHAR(20)  NOT NULL,
    text_en VARCHAR(120) NOT NULL,
    text_vi VARCHAR(120) NOT NULL,
    CONSTRAINT pk_quiz_reasons PRIMARY KEY (code),
    CONSTRAINT ck_quiz_reasons_family CHECK (family IN ('WATER', 'HIGHLAND', 'ROCKY', 'HOT'))
);

-- Why a species does well in a province, and the explanation shown after answering.
CREATE TABLE IF NOT EXISTS species_place_reasons (
    species_id    UUID         NOT NULL,
    province_slug VARCHAR(255) NOT NULL,
    reason_code   VARCHAR(30)  NOT NULL,
    fact_en       TEXT         NOT NULL,
    fact_vi       TEXT         NOT NULL,
    CONSTRAINT pk_species_place_reasons PRIMARY KEY (species_id, province_slug),
    CONSTRAINT fk_species_place_reasons_species FOREIGN KEY (species_id) REFERENCES lu_species (id) ON DELETE CASCADE,
    CONSTRAINT fk_species_place_reasons_province FOREIGN KEY (province_slug) REFERENCES provinces (slug) ON DELETE CASCADE,
    CONSTRAINT fk_species_place_reasons_reason FOREIGN KEY (reason_code) REFERENCES quiz_reasons (code)
);

COMMENT ON TABLE quiz_reasons IS 'Lý do địa lý ngắn gọn, dùng làm đáp án cho câu hỏi "Vì sao" trong Memory Quiz';
COMMENT ON TABLE species_place_reasons IS 'Vì sao một loài cây/vật nuôi hợp với một tỉnh, kèm lời giải thích';

INSERT INTO quiz_reasons (code, family, text_en, text_vi) VALUES
    ('DELTA_SILT',       'WATER',    'Flat delta land where rivers leave rich mud',     'Đồng bằng bằng phẳng, được sông bồi đắp phù sa'),
    ('RIVERBANKS',       'WATER',    'Land along big rivers, with plenty of fresh water', 'Đất ven sông lớn, có nhiều nước ngọt'),
    ('WETLANDS',         'WATER',    'Marshes, ponds and flooded fields to swim in',     'Nhiều đầm lầy, ao hồ và ruộng ngập nước để bơi lội'),
    ('BASALT_PLATEAU',   'HIGHLAND', 'Red basalt soil on high plateaus',                 'Đất đỏ badan trên các cao nguyên'),
    ('COOL_MISTY',       'HIGHLAND', 'Cool, misty hills and mountains',                  'Đồi núi mát mẻ, nhiều sương mù'),
    ('GRASSY_PLATEAU',   'HIGHLAND', 'A cool plateau covered in grass',                  'Cao nguyên mát mẻ, nhiều đồng cỏ'),
    ('STEEP_FIELDS',     'ROCKY',    'Steep, muddy fields where tractors can''t go',     'Ruộng dốc, lầy lội, máy cày khó đi'),
    ('LIMESTONE_CLIFFS', 'ROCKY',    'Steep limestone mountains and cliffs',             'Núi đá vôi dốc đứng, nhiều vách đá'),
    ('SEA_CAVES',        'ROCKY',    'Rocky islands and sea caves to nest in',           'Đảo đá và hang động ven biển để làm tổ'),
    ('HOT_DRY_WIND',     'HOT',      'Hot, dry winds and strong sunshine',               'Gió nóng khô và nắng gắt'),
    ('DRY_SANDY_SOIL',   'HOT',      'Hot weather and dry, sandy soil',                  'Nắng nóng và đất xám pha cát, khô')
ON CONFLICT (code) DO NOTHING;

-- Joined to provinces and lu_species so a database without some of them (e.g. a test seed) skips those rows.
INSERT INTO species_place_reasons (species_id, province_slug, reason_code, fact_en, fact_vi)
SELECT s.id, p.slug, v.reason_code, v.fact_en, v.fact_vi
FROM (VALUES
    -- Paddy rice
    ('c1000000-0000-0000-0000-000000000021', 'an-giang', 'DELTA_SILT',
     'An Giang is in the Mekong Delta. Every flood season the rivers spread fresh mud over the fields, and that mud feeds the rice.',
     'An Giang nằm ở đồng bằng sông Cửu Long. Mỗi mùa nước nổi, sông mang phù sa phủ lên ruộng, giúp lúa tốt hơn.'),
    ('c1000000-0000-0000-0000-000000000021', 'can-tho', 'DELTA_SILT',
     'Cần Thơ sits in the middle of the Mekong Delta, crossed by thousands of canals. Farmers use their water to flood the rice fields.',
     'Cần Thơ nằm giữa đồng bằng sông Cửu Long, có hàng nghìn kênh rạch. Nông dân dẫn nước từ kênh vào ruộng lúa.'),
    ('c1000000-0000-0000-0000-000000000021', 'ha-noi', 'DELTA_SILT',
     'Hà Nội is on the Red River Delta. The Red River carries reddish-brown mud that makes the fields rich enough for rice.',
     'Hà Nội nằm ở đồng bằng sông Hồng. Sông Hồng mang phù sa màu nâu đỏ làm ruộng đồng màu mỡ, rất hợp trồng lúa.'),
    ('c1000000-0000-0000-0000-000000000021', 'hai-phong', 'DELTA_SILT',
     'Hải Phòng is where the Red River Delta meets the sea. Its flat land and river water make good rice fields.',
     'Hải Phòng là nơi đồng bằng sông Hồng giáp biển. Đất bằng phẳng và nước sông giúp ruộng lúa phát triển.'),
    ('c1000000-0000-0000-0000-000000000021', 'bac-ninh', 'DELTA_SILT',
     'Bắc Ninh lies in the Red River Delta, where rivers bring water and mud to flat rice fields.',
     'Bắc Ninh nằm ở đồng bằng sông Hồng, nơi sông ngòi mang nước và phù sa cho những cánh đồng lúa bằng phẳng.'),
    -- Coffee
    ('c1000000-0000-0000-0000-000000000005', 'dak-lak', 'BASALT_PLATEAU',
     'Đắk Lắk is on a high plateau of red basalt soil, made by ancient volcanoes. This soil holds water and food for coffee roots.',
     'Đắk Lắk nằm trên cao nguyên đất đỏ badan, hình thành từ núi lửa cổ. Đất này giữ nước và chất dinh dưỡng tốt cho rễ cà phê.'),
    ('c1000000-0000-0000-0000-000000000005', 'gia-lai', 'BASALT_PLATEAU',
     'Gia Lai''s high plateaus are covered in red basalt soil, so coffee grows on huge farms there.',
     'Các cao nguyên ở Gia Lai phủ đất đỏ badan, nên cà phê được trồng thành những vùng rất rộng.'),
    ('c1000000-0000-0000-0000-000000000005', 'lam-dong', 'COOL_MISTY',
     'Lâm Đồng is high in the mountains around Đà Lạt. The cool air makes coffee berries ripen slowly, so the beans taste richer.',
     'Lâm Đồng nằm trên vùng núi cao quanh Đà Lạt. Khí hậu mát làm quả cà phê chín chậm, hạt thơm ngon hơn.'),
    -- Tea
    ('c1000000-0000-0000-0000-000000000020', 'thai-nguyen', 'COOL_MISTY',
     'Thái Nguyên''s green hills are cool and often misty. Tea bushes love this weather, and Tân Cương tea is famous across Vietnam.',
     'Đồi chè Thái Nguyên mát mẻ và thường có sương. Cây chè ưa khí hậu này, và chè Tân Cương nổi tiếng khắp Việt Nam.'),
    ('c1000000-0000-0000-0000-000000000020', 'lai-chau', 'COOL_MISTY',
     'Lai Châu''s high mountains are cool and wrapped in fog, and very old tea trees grow on their slopes.',
     'Núi cao Lai Châu mát mẻ, nhiều sương mù, là nơi những cây chè cổ thụ mọc trên sườn núi.'),
    -- Coconut
    ('c1000000-0000-0000-0000-000000000015', 'vinh-long', 'RIVERBANKS',
     'Vĩnh Long (which now includes Bến Tre) lies between branches of the Mekong. Its river islands and banks give coconut palms plenty of water.',
     'Vĩnh Long (nay gồm cả Bến Tre) nằm giữa các nhánh sông Mê Kông. Cồn bãi và đất ven sông có nhiều nước cho cây dừa.'),
    -- Mango
    ('c1000000-0000-0000-0000-000000000012', 'dong-thap', 'RIVERBANKS',
     'Đồng Tháp''s orchards sit along the Tiền River. Fresh water and river mud help its mangoes grow sweet.',
     'Vườn xoài Đồng Tháp nằm dọc sông Tiền. Nước ngọt và phù sa giúp xoài ngọt thơm.'),
    -- Cassava
    ('c1000000-0000-0000-0000-000000000003', 'tay-ninh', 'DRY_SANDY_SOIL',
     'Tây Ninh is hot, with dry, sandy grey soil. Many crops struggle there, but cassava''s tough roots grow well.',
     'Tây Ninh nắng nóng, đất xám pha cát và khô. Nhiều cây khó sống, nhưng sắn có rễ củ khỏe nên phát triển tốt.'),
    -- Dairy cow
    ('f1000000-0000-0000-0000-000000000002', 'son-la', 'GRASSY_PLATEAU',
     'The Mộc Châu plateau in Sơn La is cool and grassy, so dairy cows stay comfortable and have plenty to eat.',
     'Cao nguyên Mộc Châu ở Sơn La mát mẻ và nhiều cỏ, nên bò sữa sống khỏe và có nhiều thức ăn.'),
    -- Water buffalo
    ('f1000000-0000-0000-0000-000000000003', 'lai-chau', 'STEEP_FIELDS',
     'Lai Châu''s rice fields are terraces cut into steep, muddy mountainsides. Tractors can''t work there, but strong buffaloes can.',
     'Ruộng ở Lai Châu là ruộng bậc thang trên sườn núi dốc, lầy lội. Máy cày khó làm, nhưng trâu khỏe thì làm được.'),
    ('f1000000-0000-0000-0000-000000000003', 'dien-bien', 'STEEP_FIELDS',
     'Điện Biên has steep mountain fields and rocky paths, so buffaloes help farmers plough and carry loads.',
     'Điện Biên có nhiều ruộng dốc và đường núi đá, nên trâu giúp nông dân cày ruộng và chở hàng.'),
    -- Mekong duck
    ('f1000000-0000-0000-0000-000000000005', 'dong-thap', 'WETLANDS',
     'Đồng Tháp has marshes, lotus ponds and flooded rice fields, so ducks have plenty of water and food.',
     'Đồng Tháp có đầm lầy, đầm sen và ruộng ngập nước, nên vịt có nhiều nước và thức ăn.'),
    ('f1000000-0000-0000-0000-000000000005', 'vinh-long', 'WETLANDS',
     'Vĩnh Long is full of rivers, canals and wet fields, a perfect home for big flocks of ducks.',
     'Vĩnh Long có nhiều sông, kênh rạch và ruộng nước, rất hợp để nuôi những đàn vịt lớn.'),
    -- Mountain goat
    ('f1000000-0000-0000-0000-000000000006', 'ninh-binh', 'LIMESTONE_CLIFFS',
     'Ninh Bình has steep limestone mountains. Goats are great climbers and eat the plants growing on the rocks.',
     'Ninh Bình có nhiều núi đá vôi dốc đứng. Dê leo trèo giỏi và ăn cây cỏ mọc trên núi đá.'),
    -- Swiftlet
    ('f1000000-0000-0000-0000-000000000007', 'khanh-hoa', 'SEA_CAVES',
     'Khánh Hòa has rocky islands with caves just above the sea. Swiftlets build their nests high on the cave walls.',
     'Khánh Hòa có những đảo đá với hang động sát biển. Chim yến làm tổ trên vách hang cao.')
) AS v (species_id, province_slug, reason_code, fact_en, fact_vi)
JOIN provinces p ON p.slug = v.province_slug
JOIN lu_species s ON s.id = v.species_id::uuid
ON CONFLICT (species_id, province_slug) DO NOTHING;
