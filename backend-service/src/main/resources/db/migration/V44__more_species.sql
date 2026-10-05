-- V44__more_species.sql
-- More plants and animals, so fewer provinces have an empty cross-section (13 provinces had no
-- animals; Lào Cai and Quảng Ninh had nothing at all). Every pairing is a well-known one (Cà Mau
-- shrimp and crabs, Bắc Hà horses, Hương Sơn deer, Vân Đồn oysters, Sơn Trà doucs, Cát Bà langurs,
-- Lạng Sơn star anise...). The pixel sprites are in frontend-app/public/images (drawn by
-- scripts/sprites/draw-sprites.mjs).

-- 1. The Bản Đôn elephant (V6) pointed at a missing image and wasn't in any province, so nobody
--    could find it, and "find every animal" could never be finished.
UPDATE lu_species
SET name           = 'Bản Đôn Elephant',
    icon_url       = '/images/animals/elephant.png',
    description    = 'Bản Đôn in Đắk Lắk is famous for its elephants: for generations, local people tamed them to help with heavy work. Asian elephants are now endangered, and nearby Yok Đôn National Park protects the wild ones.',
    description_vi = 'Bản Đôn ở Đắk Lắk nổi tiếng với voi: nhiều thế hệ người dân nơi đây đã thuần dưỡng voi để giúp làm việc nặng. Ngày nay voi châu Á là loài nguy cấp, và Vườn quốc gia Yok Đôn gần đó bảo vệ những đàn voi hoang dã.'
WHERE id = 'f1111111-1111-1111-1111-111111111111';

-- 2. New animals (f1… = FAUNA) and plants (c1… = FLORA).
INSERT INTO lu_species (id, name, type, icon_url, description, name_vi, description_vi) VALUES
    ('f1000000-0000-0000-0000-000000000008', 'Black Tiger Shrimp', 'FAUNA', '/images/animals/shrimp.png',
     'A big striped shrimp raised in coastal ponds. Cà Mau is known as Vietnam''s shrimp capital.',
     'Tôm sú', 'Loài tôm lớn có vằn, được nuôi trong các ao đầm ven biển. Cà Mau được mệnh danh là thủ phủ con tôm của Việt Nam.'),
    ('f1000000-0000-0000-0000-000000000009', 'Mud Crab', 'FAUNA', '/images/animals/crab.png',
     'A crab with big, strong claws that lives in the mud of mangrove forests. Cà Mau''s crabs are famous all over Vietnam.',
     'Cua biển', 'Loài cua có đôi càng to khỏe, sống trong bùn của rừng ngập mặn. Cua Cà Mau nổi tiếng khắp cả nước.'),
    ('f1000000-0000-0000-0000-000000000010', 'Mountain Horse', 'FAUNA', '/images/animals/horse.png',
     'Small, sure-footed horses that carry loads along steep mountain paths. Bắc Hà in Lào Cai is famous for its horse races and its busy Sunday market.',
     'Ngựa núi', 'Những chú ngựa nhỏ, chân chắc, thồ hàng trên đường núi dốc. Bắc Hà (Lào Cai) nổi tiếng với hội đua ngựa và phiên chợ Chủ nhật đông vui.'),
    ('f1000000-0000-0000-0000-000000000011', 'Sika Deer', 'FAUNA', '/images/animals/deer.png',
     'A deer with white spots on its back. Families in Hương Sơn, Hà Tĩnh, have raised sika deer for generations.',
     'Hươu sao', 'Loài hươu có những đốm trắng trên lưng. Nhiều gia đình ở Hương Sơn (Hà Tĩnh) đã nuôi hươu sao qua nhiều thế hệ.'),
    ('f1000000-0000-0000-0000-000000000012', 'Oyster', 'FAUNA', '/images/animals/oyster.png',
     'A shellfish that grows on rocks or ropes and feeds by filtering tiny bits of food out of the water. The calm bays of Vân Đồn in Quảng Ninh are famous for oysters.',
     'Hàu', 'Loài thân mềm có vỏ, sống bám trên đá hoặc dây và ăn bằng cách lọc thức ăn nhỏ xíu trong nước. Các vịnh lặng sóng ở Vân Đồn (Quảng Ninh) nổi tiếng với nghề nuôi hàu.'),
    ('f1000000-0000-0000-0000-000000000013', 'Red-shanked Douc', 'FAUNA', '/images/animals/douc.png',
     'A colourful monkey with a grey body, red-brown legs and a golden face. A large group lives in the forest of the Sơn Trà peninsula, right next to the city of Đà Nẵng. It is protected by law.',
     'Voọc chà vá chân nâu', 'Loài voọc nhiều màu sắc với thân xám, chân nâu đỏ và khuôn mặt vàng cam. Một quần thể lớn sống trong rừng trên bán đảo Sơn Trà, ngay cạnh thành phố Đà Nẵng. Loài này được pháp luật bảo vệ.'),
    ('f1000000-0000-0000-0000-000000000014', 'Cát Bà Langur', 'FAUNA', '/images/animals/cat-ba-langur.png',
     'One of the rarest monkeys in the world. It has a golden-white head and a dark body, and lives only on Cát Bà Island in Hải Phòng.',
     'Voọc Cát Bà', 'Một trong những loài linh trưởng hiếm nhất thế giới. Voọc có đầu màu vàng trắng, thân sẫm màu và chỉ sống trên đảo Cát Bà (Hải Phòng).'),
    ('f1000000-0000-0000-0000-000000000015', 'Hatinh Langur', 'FAUNA', '/images/animals/hatinh-langur.png',
     'A black langur with a white stripe from the corner of its mouth to its ear. It lives in limestone forests, and Phong Nha-Kẻ Bàng National Park is one of its most important homes.',
     'Voọc Hà Tĩnh', 'Loài voọc lông đen với một vệt trắng kéo từ khóe miệng đến tai. Voọc sống trong rừng núi đá vôi, và Vườn quốc gia Phong Nha - Kẻ Bàng là một trong những nơi sống quan trọng nhất của chúng.'),
    ('c1000000-0000-0000-0000-000000000022', 'Star Anise', 'FLORA', '/images/crops/star-anise.png',
     'A tree whose star-shaped fruit is dried into the spice that flavours phở. Lạng Sơn grows more star anise than anywhere else in Vietnam.',
     'Hồi', 'Cây có quả hình ngôi sao, được phơi khô làm gia vị nấu phở. Lạng Sơn là nơi trồng nhiều hồi nhất Việt Nam.'),
    ('c1000000-0000-0000-0000-000000000023', 'Black Cardamom', 'FLORA', '/images/crops/cardamom.png',
     'A tall herb that grows in the shade of cool mountain forests. Its red fruits are dried into a smoky spice.',
     'Thảo quả', 'Cây thân thảo cao, mọc dưới tán rừng mát mẻ trên núi cao. Quả chín đỏ được sấy khô làm gia vị.'),
    ('c1000000-0000-0000-0000-000000000024', 'Golden Camellia', 'FLORA', '/images/crops/golden-camellia.png',
     'A rare camellia with bright yellow flowers that grows wild in the forests of Ba Chẽ, Quảng Ninh. Its flowers are dried to make tea.',
     'Trà hoa vàng', 'Loài trà quý hiếm có hoa vàng tươi, mọc tự nhiên trong rừng ở Ba Chẽ (Quảng Ninh). Hoa được phơi khô để pha trà.')
ON CONFLICT (id) DO NOTHING;

-- 3. Which provinces they live in (also the elephant, and Đông Tảo chickens for Hưng Yên).
INSERT INTO geo_species (id, target_type, target_id, species_id)
SELECT uuid_generate_v4(), 'PROVINCE', p.id, v.species_id::uuid
FROM (VALUES
    ('f1111111-1111-1111-1111-111111111111', 'dak-lak'),
    ('f1000000-0000-0000-0000-000000000004', 'hung-yen'),
    ('f1000000-0000-0000-0000-000000000008', 'ca-mau'),
    ('f1000000-0000-0000-0000-000000000008', 'hue'),
    ('f1000000-0000-0000-0000-000000000009', 'ca-mau'),
    ('f1000000-0000-0000-0000-000000000010', 'lao-cai'),
    ('f1000000-0000-0000-0000-000000000011', 'ha-tinh'),
    ('f1000000-0000-0000-0000-000000000012', 'quang-ninh'),
    ('f1000000-0000-0000-0000-000000000013', 'da-nang'),
    ('f1000000-0000-0000-0000-000000000014', 'hai-phong'),
    ('f1000000-0000-0000-0000-000000000015', 'quang-tri'),
    ('c1000000-0000-0000-0000-000000000022', 'lang-son'),
    ('c1000000-0000-0000-0000-000000000023', 'lao-cai'),
    ('c1000000-0000-0000-0000-000000000024', 'quang-ninh')
) AS v (species_id, province_slug)
JOIN provinces p ON p.slug = v.province_slug
JOIN lu_species s ON s.id = v.species_id::uuid
WHERE NOT EXISTS (
    SELECT 1 FROM geo_species g WHERE g.target_type = 'PROVINCE' AND g.target_id = p.id AND g.species_id = s.id
);

-- 4. "Why here?" facts (cross-section card and Memory Quiz's why-question), as in V40.
INSERT INTO quiz_reasons (code, family, text_en, text_vi) VALUES
    ('MANGROVE_COAST', 'WATER', 'Warm coastal water and mangrove forests',      'Nước ven biển ấm và rừng ngập mặn'),
    ('LAGOONS',        'WATER', 'Big lagoons where river water meets the sea',  'Đầm phá rộng, nơi nước sông gặp nước biển'),
    ('CALM_BAYS',      'WATER', 'Calm, clean bays sheltered by islands',        'Vịnh biển lặng sóng, nước sạch, có đảo che chắn')
ON CONFLICT (code) DO NOTHING;

INSERT INTO species_place_reasons (species_id, province_slug, reason_code, fact_en, fact_vi)
SELECT s.id, p.slug, v.reason_code, v.fact_en, v.fact_vi
FROM (VALUES
    ('f1000000-0000-0000-0000-000000000004', 'hung-yen', 'DELTA_SILT',
     'Hưng Yên is in the Red River Delta, with flat farmland and plenty of rice to feed poultry. It is home to the Đông Tảo chicken, famous for its huge, thick legs.',
     'Hưng Yên nằm ở đồng bằng sông Hồng, đất đai bằng phẳng và nhiều lúa gạo để nuôi gia cầm. Đây là quê hương của gà Đông Tảo, nổi tiếng với đôi chân to và dày.'),
    ('f1000000-0000-0000-0000-000000000008', 'ca-mau', 'MANGROVE_COAST',
     'Cà Mau is at the southern tip of Vietnam, with sea on three sides and many mangrove forests. Its warm, slightly salty water is ideal for shrimp ponds.',
     'Cà Mau ở cực Nam Việt Nam, ba mặt giáp biển và có nhiều rừng ngập mặn. Nước lợ ấm áp ở đây rất hợp để nuôi tôm.'),
    ('f1000000-0000-0000-0000-000000000008', 'hue', 'LAGOONS',
     'Huế has the Tam Giang-Cầu Hai lagoon, one of the largest lagoons in Southeast Asia. River water mixes with sea water there, and people raise shrimp in it.',
     'Huế có hệ đầm phá Tam Giang - Cầu Hai, một trong những đầm phá lớn nhất Đông Nam Á. Nước sông hòa với nước biển, và người dân nuôi tôm ở đây.'),
    ('f1000000-0000-0000-0000-000000000009', 'ca-mau', 'MANGROVE_COAST',
     'Mud crabs hide among the mangrove roots in Cà Mau''s soft coastal mud, where every tide brings them food.',
     'Cua biển ẩn mình giữa rễ cây đước trong bùn mềm ven biển Cà Mau, nơi mỗi con nước thủy triều mang thức ăn đến.'),
    ('f1000000-0000-0000-0000-000000000012', 'quang-ninh', 'CALM_BAYS',
     'Thousands of islands shelter Quảng Ninh''s bays from big waves, so the water stays calm and clean for oysters.',
     'Hàng nghìn hòn đảo che chắn các vịnh ở Quảng Ninh khỏi sóng lớn, nên nước luôn lặng và sạch, rất hợp để nuôi hàu.'),
    ('f1000000-0000-0000-0000-000000000014', 'hai-phong', 'LIMESTONE_CLIFFS',
     'Cát Bà Island is covered in steep limestone hills. The langurs sleep in caves and on rock ledges that predators can''t reach.',
     'Đảo Cát Bà phủ kín núi đá vôi dốc đứng. Voọc ngủ trong hang và trên gờ đá, nơi kẻ thù không với tới.'),
    ('f1000000-0000-0000-0000-000000000015', 'quang-tri', 'LIMESTONE_CLIFFS',
     'Phong Nha-Kẻ Bàng (in the old Quảng Bình, now part of Quảng Trị) is a huge area of forest-covered limestone mountains. Hatinh langurs climb its cliffs and shelter in its caves.',
     'Phong Nha - Kẻ Bàng (thuộc Quảng Bình cũ, nay là tỉnh Quảng Trị) là vùng núi đá vôi rộng lớn phủ rừng. Voọc Hà Tĩnh leo trèo trên vách đá và trú trong hang.'),
    ('c1000000-0000-0000-0000-000000000022', 'lang-son', 'COOL_MISTY',
     'Lạng Sơn''s hills are cool and damp for much of the year, and star anise trees grow well on them.',
     'Đồi núi Lạng Sơn mát mẻ, ẩm ướt quanh năm, rất hợp với cây hồi.'),
    ('c1000000-0000-0000-0000-000000000023', 'lao-cai', 'COOL_MISTY',
     'The high mountains around Sa Pa in Lào Cai are cool and misty. Black cardamom grows best in this shade and damp air, under the forest trees.',
     'Núi cao quanh Sa Pa (Lào Cai) mát mẻ, nhiều sương mù. Thảo quả phát triển tốt nhất trong bóng râm và không khí ẩm như vậy, dưới tán cây rừng.')
) AS v (species_id, province_slug, reason_code, fact_en, fact_vi)
JOIN provinces p ON p.slug = v.province_slug
JOIN lu_species s ON s.id = v.species_id::uuid
ON CONFLICT (species_id, province_slug) DO NOTHING;
