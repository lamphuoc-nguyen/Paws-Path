-- ── New title badges ──
INSERT INTO lu_titles (id, name, icon, description) VALUES
    ('b1000000-0000-0000-0000-000000000009', 'Northern Port Powerhouse', '⚓', 'Vietnam''s leading northern port city and a major hub for shipping, logistics, and export trade.'),
    ('b1000000-0000-0000-0000-000000000010', 'Longest Coastline in Vietnam', '🏖️', 'Home to the longest coastline of any Vietnamese province, spanning nearly 500km after the 2025 merger.'),
    ('b1000000-0000-0000-0000-000000000011', 'Floating Market Capital', '🛶', 'Home to Cai Rang, one of the largest and most iconic floating markets in the Mekong Delta.'),
    ('b1000000-0000-0000-0000-000000000012', 'Kingdom of Coconuts', '🥥', 'Home to Vietnam''s largest coconut-growing region, historically the heart of the country''s coconut industry.'),
    ('b1000000-0000-0000-0000-000000000013', 'Southernmost Point of Vietnam', '🧭', 'Home to Mui Ca Mau (Ca Mau Cape), the southernmost point on mainland Vietnam.'),
    ('b1000000-0000-0000-0000-000000000014', 'Home of Vietnam''s Largest Island', '🏝️', 'Home to Phu Quoc, Vietnam''s largest island and a UNESCO-recognized biosphere reserve.'),
    ('b1000000-0000-0000-0000-000000000015', 'Roof of Indochina', '🏔️', 'Home to Fansipan, the highest peak in Indochina, and the UNESCO-recognized Sa Pa terraced rice fields.'),
    ('b1000000-0000-0000-0000-000000000016', 'Sarus Crane Sanctuary', '🦩', 'Home to Tram Chim National Park, a Ramsar-listed wetland and one of the last refuges of the endangered Sarus crane in Vietnam.'),
    ('b1000000-0000-0000-0000-000000000017', 'Vietnam''s Largest Province', '🗺️', 'The largest administrative unit in Vietnam by land area following the 2025 mega-mergers.'),
    ('b1000000-0000-0000-0000-000000000018', 'Most Populous Mega-City', '🏙️', 'Vietnam''s largest economic engine and most populated urban center, exceeding 14 million residents.'),
    ('b1000000-0000-0000-0000-000000000019', 'World Heritage Hub', '🏛️', 'Home to multiple world-renowned UNESCO natural or cultural heritage sites within its borders.'),
    ('b1000000-0000-0000-0000-000000000020', 'Coffee & Coast', '☕', 'A unique province bridging the breezy Central Highlands directly to the sunny South Central Coast.')
ON CONFLICT DO NOTHING;

-- ── Hai Phong ──
UPDATE provinces SET
  description = 'Formed by merging Hai Duong province into Hai Phong City in 2025, this centrally-governed city is now Vietnam''s third-largest economy after Ho Chi Minh City and Hanoi, and a leading northern port and logistics hub.',
  fun_facts = ARRAY[
    'Hai Phong is nicknamed "Thanh Pho Hoa Phuong Do" (City of Red Flame Trees) for the flamboyant trees that bloom bright red across the city every summer.',
    'The merged city ranked first in Vietnam''s 2025 Provincial Competitiveness Index (PCI).',
    'Do Son, a beach town on the Hai Phong coast, has hosted a traditional buffalo-fighting festival for centuries.'
  ],
  former_provinces = ARRAY['Hai Phong', 'Hai Duong']
WHERE slug = 'hai-phong';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000009' FROM provinces p WHERE p.slug = 'hai-phong';

-- ── Ninh Binh ──
UPDATE provinces SET
  description = 'Formed from the 2025 merger of Ha Nam, Nam Dinh, and Ninh Binh, this province combines dramatic karst landscapes with two of Vietnam''s largest religious complexes and the ancient capital of the Dinh and Le dynasties.',
  fun_facts = ARRAY[
    'The Trang An Landscape Complex is a UNESCO World Heritage Site, home to towering limestone karst peaks and underground rivers explored by small boat.',
    'Bai Dinh Pagoda, within the merged province, is considered the largest pagoda complex in Southeast Asia.',
    'Hoa Lu, the 10th-century capital of Vietnam under the Dinh and Le dynasties, lies within Ninh Binh, predating both Hanoi and Hue as a seat of power.'
  ],
  former_provinces = ARRAY['Ninh Binh', 'Ha Nam', 'Nam Dinh']
WHERE slug = 'ninh-binh';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000004' FROM provinces p WHERE p.slug = 'ninh-binh';

-- ── Khanh Hoa ──
UPDATE provinces SET
  description = 'Merged with Ninh Thuan in 2025, Khanh Hoa now stretches along nearly 500km of coastline, the longest of any Vietnamese province, anchored by the resort city of Nha Trang.',
  fun_facts = ARRAY[
    'The merged province holds the longest coastline in Vietnam at nearly 500km, combining Khanh Hoa''s original 385km with Ninh Thuan''s 105km.',
    'Nha Trang is home to Po Nagar, a cluster of Cham towers dating back to the 8th century.',
    'Hon Mun, an island near Nha Trang, is part of Vietnam''s first officially designated marine protected area.'
  ],
  former_provinces = ARRAY['Khanh Hoa', 'Ninh Thuan']
WHERE slug = 'khanh-hoa';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000010' FROM provinces p WHERE p.slug = 'khanh-hoa';

-- ── Can Tho ──
UPDATE provinces SET
  description = 'Formed by merging Soc Trang and Hau Giang into Can Tho City in 2025, this centrally-governed city is the commercial heart of the Mekong Delta and, for the first time in its history, a coastal city.',
  fun_facts = ARRAY[
    'Cai Rang floating market, held daily at dawn on the Can Tho River, is one of the largest and most famous floating markets in the Mekong Delta.',
    'Before 2025, Can Tho had no coastline of its own; the merger with Soc Trang gave it direct access to the sea for the first time.',
    'Can Tho is often called the unofficial capital of the Mekong Delta region.'
  ],
  former_provinces = ARRAY['Can Tho', 'Soc Trang', 'Hau Giang']
WHERE slug = 'can-tho';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000011' FROM provinces p WHERE p.slug = 'can-tho';

-- ── Vinh Long ──
UPDATE provinces SET
  description = 'Formed from the 2025 merger of Ben Tre, Tra Vinh, and Vinh Long, this Mekong Delta province combines fruit orchards, coconut plantations, and Khmer cultural heritage.',
  fun_facts = ARRAY[
    'Former Ben Tre is historically known as Vietnam''s "Kingdom of Coconuts," long the country''s largest coconut-growing region.',
    'Tra Vinh, part of the merger, is home to one of Vietnam''s largest Khmer communities and hundreds of Khmer Buddhist pagodas.',
    'Vinh Long''s riverine islands and orchards are a well-known destination for Mekong Delta homestay tourism.'
  ],
  former_provinces = ARRAY['Vinh Long', 'Ben Tre', 'Tra Vinh']
WHERE slug = 'vinh-long';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000012' FROM provinces p WHERE p.slug = 'vinh-long';

-- ── Ca Mau ──
UPDATE provinces SET
  description = 'Merged with Bac Lieu in 2025, Ca Mau occupies the southernmost tip of the Vietnamese mainland, dominated by mangrove forests and extensive shrimp aquaculture.',
  fun_facts = ARRAY[
    'Mui Ca Mau (Ca Mau Cape), within the province, is the southernmost point of mainland Vietnam.',
    'The U Minh Ha mangrove forest is one of the largest remaining mangrove ecosystems in Vietnam.',
    'Bac Lieu, now merged into Ca Mau, was historically home to one of southern Vietnam''s most famous wealthy landowning families, subject of many local folk tales.'
  ],
  former_provinces = ARRAY['Ca Mau', 'Bac Lieu']
WHERE slug = 'ca-mau';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000013' FROM provinces p WHERE p.slug = 'ca-mau';

-- ── An Giang ──
UPDATE provinces SET
  description = 'Formed by merging Kien Giang into An Giang in 2025, this province now spans from Mekong Delta farmland to Phu Quoc, Vietnam''s largest island, combining spiritual pilgrimage sites with major island tourism.',
  fun_facts = ARRAY[
    'Phu Quoc, now part of An Giang, is Vietnam''s largest island and was named Asia''s most beautiful island by Conde Nast Traveler in 2025.',
    'Phu Quoc fish sauce, protected as a geographical indication by the EU, is considered among the finest in Vietnam.',
    'Ba Chua Xu Temple on Sam Mountain, in former An Giang territory, is one of the most visited pilgrimage sites in southern Vietnam.'
  ],
  former_provinces = ARRAY['An Giang', 'Kien Giang']
WHERE slug = 'an-giang';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000014' FROM provinces p WHERE p.slug = 'an-giang';

-- ── Lao Cai ──
UPDATE provinces SET
  description = 'Formed by merging Yen Bai into Lao Cai in 2025, this northern mountain province is home to Sa Pa''s terraced rice fields and Fansipan, the highest peak in Indochina.',
  fun_facts = ARRAY[
    'Fansipan, within the province, is the highest peak in Indochina, standing over 3,140 meters tall.',
    'The Sa Pa terraced rice fields are recognized as one of Vietnam''s most iconic cultural landscapes.',
    'Former Yen Bai''s Mu Cang Chai terraces are also renowned, meaning the merged province now holds two of northern Vietnam''s most famous terraced-field landscapes.'
  ],
  former_provinces = ARRAY['Lao Cai', 'Yen Bai']
WHERE slug = 'lao-cai';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000015' FROM provinces p WHERE p.slug = 'lao-cai';

-- ── Dong Thap ──
UPDATE provinces SET
  description = 'Formed by merging Tien Giang into Dong Thap in 2025, this Mekong Delta province is known for its lotus fields, rice production, and one of Vietnam''s most important wetland bird sanctuaries.',
  fun_facts = ARRAY[
    'Tram Chim National Park, within the province, is a Ramsar-listed wetland and a critical habitat for the endangered Sarus crane.',
    'The Dong Thap Muoi (Plain of Reeds) region is famous for its seasonal lotus fields, a major regional tourism draw.',
    'Sa Dec, a town in former Dong Thap, is known as a centuries-old center of ornamental flower cultivation.'
  ],
  former_provinces = ARRAY['Dong Thap', 'Tien Giang']
WHERE slug = 'dong-thap';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000016' FROM provinces p WHERE p.slug = 'dong-thap';

-- ── Tuyen Quang ──
UPDATE provinces SET
  description = 'Formed by merging Ha Giang into Tuyen Quang in 2025, this northern province features towering karst peaks and critical historical bases of the Vietnamese revolution.',
  fun_facts = ARRAY[
    'Home to the Dong Van Karst Plateau, a UNESCO Global Geopark located in the former Ha Giang territory.',
    'Contains the Tan Trao historical site, which served as a crucial revolutionary base during the August Revolution.'
  ],
  former_provinces = ARRAY['Tuyen Quang', 'Ha Giang']
WHERE slug = 'tuyen-quang';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000019' FROM provinces p WHERE p.slug = 'tuyen-quang';


-- ── Thái Nguyên ──
UPDATE provinces SET
  description = 'Formed from the merger of Bac Kan and Thai Nguyen, blending vast terraced tea plantations with Vietnam''s largest natural freshwater lake.',
  fun_facts = ARRAY[
    'Ba Be Lake, located in former Bac Kan, is recognized as Vietnam''s largest natural freshwater lake.',
    'Thai Nguyen is historically renowned across Vietnam for its premium green tea production.'
  ],
  former_provinces = ARRAY['Thai Nguyen', 'Bac Kan']
WHERE slug = 'thai-nguyen';


-- ── Phú Thọ ──
UPDATE provinces SET
  description = 'A massive 2025 merger of Hoa Binh, Vinh Phuc, and Phu Tho, creating a major economic, industrial, and cultural powerhouse in the northern midlands.',
  fun_facts = ARRAY[
    'Home to the Hung Kings Temple, the spiritual epicenter for honoring Vietnam''s legendary ancient founders.',
    'Features the massive Hoa Binh Dam on the Da River, once the largest hydroelectric dam in Southeast Asia.',
    'Tam Dao, in former Vinh Phuc, is a famous, perpetually cool mountain retreat built by the French.'
  ],
  former_provinces = ARRAY['Phu Tho', 'Vinh Phuc', 'Hoa Binh']
WHERE slug = 'phu-tho';


-- ── Bắc Ninh ──
UPDATE provinces SET
  description = 'The 2025 merger of Bac Giang and Bac Ninh solidifies this region as a northern industrial giant and the traditional heart of Kinh Bac culture.',
  fun_facts = ARRAY[
    'Renowned as the birthplace of Quan Ho folk singing, a UNESCO Intangible Cultural Heritage.',
    'The merged province is one of Vietnam''s densest hubs for foreign direct investment (FDI) and global electronics manufacturing.'
  ],
  former_provinces = ARRAY['Bac Ninh', 'Bac Giang']
WHERE slug = 'bac-ninh';


-- ── Hưng Yên ──
UPDATE provinces SET
  description = 'Merged with Thai Binh in 2025, this Red River Delta region remains Vietnam''s smallest province by area but holds an incredibly high population density.',
  fun_facts = ARRAY[
    'Despite the merger, it remains Vietnam''s smallest province by area, covering roughly 2,514 km².',
    'Pho Hien in Hung Yen was famously one of Vietnam''s most prosperous international trading ports in the 16th and 17th centuries.'
  ],
  former_provinces = ARRAY['Hung Yen', 'Thai Binh']
WHERE slug = 'hung-yen';


-- ── Quảng Trị ──
UPDATE provinces SET
  description = 'The 2025 merger of Quang Binh and Quang Tri creates a province incredibly rich in spectacular subterranean natural wonders and modern historical sites.',
  fun_facts = ARRAY[
    'Home to Phong Nha-Ke Bang National Park, containing Son Doong, the largest known cave passage in the world.',
    'Contains the historic Demilitarized Zone (DMZ) and the extensive Vinh Moc tunnels from the Vietnam War.'
  ],
  former_provinces = ARRAY['Quang Tri', 'Quang Binh']
WHERE slug = 'quang-tri';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000019' FROM provinces p WHERE p.slug = 'quang-tri';


-- ── Đà Nẵng ──
UPDATE provinces SET
  description = 'By absorbing Quang Nam in 2025, Da Nang City now encompasses a massive international coastal hub alongside multiple ancient UNESCO World Heritage sites.',
  fun_facts = ARRAY[
    'The expanded city limits now include Hoi An Ancient Town and My Son Sanctuary, both UNESCO World Heritage sites.',
    'Da Nang is famous for its unique coastal bridges, including the spectacular fire-breathing Dragon Bridge.'
  ],
  former_provinces = ARRAY['Da Nang', 'Quang Nam']
WHERE slug = 'da-nang';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000019' FROM provinces p WHERE p.slug = 'da-nang';


-- ── Quảng Ngãi ──
UPDATE provinces SET
  description = 'The 2025 merger with Kon Tum transforms Quang Ngai into a unique province spanning from the deep Central Highlands down to the coastal islands.',
  fun_facts = ARRAY[
    'Mount Ngoc Linh, located in former Kon Tum, is famous for its rare and highly valuable endemic ginseng.',
    'Ly Son Island, off the coast of Quang Ngai, is nationally renowned as the "Kingdom of Garlic."'
  ],
  former_provinces = ARRAY['Quang Ngai', 'Kon Tum']
WHERE slug = 'quang-ngai';


-- ── Gia Lai ──
UPDATE provinces SET
  description = 'Merged with Binh Dinh in 2025, this vast central province connects the sunny coastal beaches of Quy Nhon directly to the breezy Central Highlands.',
  fun_facts = ARRAY[
    'Combines the highland coffee and rubber plantations of Pleiku with the beautiful coastal resorts of Quy Nhon.',
    'Former Binh Dinh is historically known as the cradle of traditional Tay Son martial arts.'
  ],
  former_provinces = ARRAY['Gia Lai', 'Binh Dinh']
WHERE slug = 'gia-lai';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000020' FROM provinces p WHERE p.slug = 'gia-lai';


-- ── Đắk Lắk ──
UPDATE provinces SET
  description = 'The 2025 addition of Phu Yen to Dak Lak gives the traditional "Coffee Capital" of Vietnam direct access to the sea.',
  fun_facts = ARRAY[
    'Buon Ma Thuot in Dak Lak is widely celebrated as the coffee capital of Vietnam.',
    'Ghenh Da Dia (The Cliff of Stone Plates) in former Phu Yen features stunning interlocking basalt columns plunging into the ocean.'
  ],
  former_provinces = ARRAY['Dak Lak', 'Phu Yen']
WHERE slug = 'dak-lak';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000020' FROM provinces p WHERE p.slug = 'dak-lak';


-- ── Lâm Đồng ──
UPDATE provinces SET
  description = 'The 2025 mega-merger of Lam Dong, Dak Nong, and Binh Thuan creates Vietnam''s largest province, spanning from cool pine forests to coastal sand dunes.',
  fun_facts = ARRAY[
    'It is now the largest province in Vietnam by total land area, encompassing over 24,000 km².',
    'Travelers can now experience the misty pine forests of Da Lat and the massive coastal sand dunes of Mui Ne within the exact same province.'
  ],
  former_provinces = ARRAY['Lam Dong', 'Dak Nong', 'Binh Thuan']
WHERE slug = 'lam-dong';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000017' FROM provinces p WHERE p.slug = 'lam-dong';


-- ── Hồ Chí Minh City (TP.HCM) ──
UPDATE provinces SET
  description = 'The 2025 incorporation of Binh Duong and Ba Ria - Vung Tau transforms Ho Chi Minh City into Vietnam''s most populous mega-city and largest economic hub.',
  fun_facts = ARRAY[
    'With over 14 million residents, it is by far the most populous administrative unit in Vietnam.',
    'The merger gives the landlocked mega-city a massive coastline and port network, including the popular beaches of Vung Tau and Con Dao island.'
  ],
  former_provinces = ARRAY['Ho Chi Minh City', 'Binh Duong', 'Ba Ria - Vung Tau']
WHERE slug = 'ho-chi-minh';

INSERT INTO geo_province_titles (target_type, target_id, title_id)
SELECT 'PROVINCE', p.id, 'b1000000-0000-0000-0000-000000000018' FROM provinces p WHERE p.slug = 'ho-chi-minh';


-- ── Đồng Nai ──
UPDATE provinces SET
  description = 'Merged with Binh Phuoc in 2025, Dong Nai is a colossal industrial and agricultural engine in the Southeast region.',
  fun_facts = ARRAY[
    'Contains parts of Cat Tien National Park, one of the largest and most biodiverse protected tropical rainforests in Vietnam.',
    'Former Binh Phuoc is internationally recognized as Vietnam''s undisputed capital of cashew production.'
  ],
  former_provinces = ARRAY['Dong Nai', 'Binh Phuoc']
WHERE slug = 'dong-nai';


-- ── Tây Ninh ──
UPDATE provinces SET
  description = 'The 2025 merger of Long An and Tay Ninh creates a unique bridge connecting the Southeast region directly into the upper Mekong Delta.',
  fun_facts = ARRAY[
    'Home to Ba Den Mountain (Black Virgin Mountain), the highest peak in southern Vietnam.',
    'Contains the Cao Dai Holy See, the spectacular and vibrantly colored architectural center of the syncretic Cao Dai religion.'
  ],
  former_provinces = ARRAY['Tay Ninh', 'Long An']
WHERE slug = 'tay-ninh';

-- ── Hà Nội ──
UPDATE provinces SET
  description = 'The capital city of Vietnam, serving as the nation''s political, cultural, and historical heart for over a millennium, blending ancient traditions with rapid modern development.',
  fun_facts = ARRAY[
    'Hà Nội celebrated its official millennial anniversary (1000 years) in 2010, traceing its roots back to the founding of Thang Long in 1010.',
    'The Old Quarter features 36 historic streets, each originally dedicated to a specific specialized trade or craft guild.',
    'Hoan Kiem Lake (Lake of the Returned Sword) is home to the iconic Turtle Tower and legends of Emperor Le Loi''s magical sword.'
  ]
WHERE slug = 'ha-noi';

-- ── Quảng Ninh ──
UPDATE provinces SET
  description = 'Located along the northeastern coast, this province is a global tourism icon and a strategic industrial region, famous for its magnificent seascapes and deep mining history.',
  fun_facts = ARRAY[
    'Home to Ha Long Bay, a world-famous UNESCO World Heritage Site featuring thousands of towering limestone karsts rising from emerald waters.',
    'Quang Ninh is the undisputed coal mining center of Vietnam, producing the vast majority of the country''s high-grade anthracite.',
    'Yen Tu Mountain within the province is regarded as the cradle of Zen Buddhism in Vietnam, founded by King Tran Nhan Tong.'
  ]
WHERE slug = 'quang-ninh';

-- ── Thừa Thiên Huế (Hue) ──
UPDATE provinces SET
  description = 'The former imperial capital of Vietnam under the Nguyen Dynasty, globally renowned for its deeply preserved royal architecture, historical citadels, and poetic river landscapes.',
  fun_facts = ARRAY[
    'The Complex of Hue Monuments was the very first site in Vietnam to be inscribed as a UNESCO World Heritage Site in 1993.',
    'The Perfume River (Song Huong) cuts directly through the city, named after the scent of falling orchard blossoms upstream in autumn.',
    'Hue imperial cuisine is famously complex, historically featuring hundreds of unique, small-portion dishes meticulously prepared for royalty.'
  ]
WHERE slug = 'hue';

-- ── Nghệ An ──
UPDATE provinces SET
  description = 'The largest province in North-Central Vietnam, featuring a diverse geography that transitions from a vast coastline to rugged mountain ranges along the Laotian border.',
  fun_facts = ARRAY[
    'Nghệ An is celebrated as the birthplace of President Ho Chi Minh, whose childhood home in Kim Lien is a major national historical site.',
    'The province has a deep-rooted historical reputation for producing brilliant scholars, revolutionary figures, and high-scoring students.',
    'Pumat National Park within the province hosts incredible biodiversity, acting as a critical habitat for the highly rare Saola.'
  ]
WHERE slug = 'nghe-an';

-- ── Hà Tĩnh ──
UPDATE provinces SET
  description = 'A resilient North-Central coastal province known for its dramatic mountain-to-sea topography, rich literary heritage, and massive industrial mineral reserves.',
  fun_facts = ARRAY[
    'Hà Tĩnh is the birthplace of Nguyen Du, Vietnam''s most celebrated historical poet and the author of the national epic "The Tale of Kieu."',
    'Dong Loc Junction within the province is a deeply revered historical site honoring the heroism of young volunteer workers during the war.',
    'Sits on top of the Thach Khe mine, one of the largest iron ore deposits found anywhere in Southeast Asia.'
  ]
WHERE slug = 'ha-tinh';

-- ── Thanh Hóa ──
UPDATE provinces SET
  description = 'A massive gateway province bridging the northern and central regions of Vietnam, combining a rich archaeological history with extensive agricultural and manufacturing plains.',
  fun_facts = ARRAY[
    'Home to the Citadel of the Ho Dynasty, a unique 14th-century fortress constructed completely out of massive stone blocks without mortar, now a UNESCO site.',
    'The province was the staging ground for the historic Lam Son Uprising led by Le Loi, which successfully liberated the nation in the 15th century.',
    'Sam Son beach has been one of northern Vietnam''s most popular and bustling summer resort destinations since the early 1900s.'
  ]
WHERE slug = 'thanh-hoa';

-- ── Sơn La ──
UPDATE provinces SET
  description = 'A rugged, high-altitude northwestern province dominated by expansive rolling plateaus, hydro-electric infrastructure, and vibrant ethnic minority cultures.',
  fun_facts = ARRAY[
    'The Moc Chau Plateau is highly famous across Vietnam for its cool alpine climate, vast green tea hills, and dairy cattle farms.',
    'The Son La Hydropower Station on the Da River is one of the largest and most powerful hydroelectric installations in Southeast Asia.',
    'Home to twelve distinct ethnic minority groups, with the Thai and H''mong communities making up a large part of the local heritage.'
  ]
WHERE slug = 'son-la';

-- ── Điện Biên ──
UPDATE provinces SET
  description = 'A deeply historic mountain province in the remote northwest, universally recognized for its valley battles that altered modern global geopolitical history.',
  fun_facts = ARRAY[
    'The valley town of Dien Bien Phu was the site of the historic 1954 military victory that led to the end of French colonial rule in Indochina.',
    'Every spring, the mountainsides of Dien Bien burst into a stunning sea of white Ban flowers (Bauhinia variegata), the symbol of the northwest.',
    'Shares a highly strategic, mountainous international border tri-point where Vietnam, Laos, and China all meet.'
  ]
WHERE slug = 'dien-bien';

-- ── Lai Châu ──
UPDATE provinces SET
  description = 'A dramatic, sparsely populated frontier province in the far northwest, characterized by soaring mountain ridges, deep river canyons, and valuable medicinal forests.',
  fun_facts = ARRAY[
    'Lai Chau contains some of the highest mountain peaks in Vietnam, including Pu Si Lung and Pu Ta Leng, both rising well over 3,000 meters.',
    'The deep mountain forests here are highly prized for hosting rare patches of wild, high-value Vietnamese Mountain Ginseng.',
    'Features the unique tactical loop of the O Quy Ho pass, one of the most breathtaking and challenging mountain drives in Southeast Asia.'
  ]
WHERE slug = 'lai-chau';

-- ── Cao Bằng ──
UPDATE provinces SET
  description = 'A stunning northern border province renowned for its geological wonders, unique karst valleys, and deep foundational ties to early revolutionary history.',
  fun_facts = ARRAY[
    'Home to Ban Gioc Waterfall, a breathtaking, multi-tiered cascade that ranks as one of the largest international border waterfalls in the world.',
    'The entire province is designated as the Non Nuoc Cao Bang UNESCO Global Geopark due to its unique fossil layouts and 300-million-year-old landscapes.',
    'Contains Pac Bo Cave, the hidden wilderness location where Ho Chi Minh lived and mapped out the revolution immediately after returning to Vietnam in 1941.'
  ]
WHERE slug = 'cao-bang';

-- ── Lạng Sơn ──
UPDATE provinces SET
  description = 'A crucial northeastern frontier province sharing a massive international border, renowned for its strategic mountain passes and deep cross-cultural trading history.',
  fun_facts = ARRAY[
    'The historic Chi Lang Pass is located here, serving as a defensive chokepoint that saw major Vietnamese military victories against invading armies in 981, 1076, 1285, and 1427.',
    'Mau Son Mountain is the highest peak in the province at 1,541 meters, and is famous for its traditional Dao herbal wine.',
    'The province is home to a highly diverse population comprising seven main ethnic groups: the Nung, Tay, Kinh, Dao, Hoa, San Chay, and Hmong.'
  ]
WHERE slug = 'lang-son';