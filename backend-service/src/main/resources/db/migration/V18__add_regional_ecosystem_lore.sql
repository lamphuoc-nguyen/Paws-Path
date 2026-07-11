-- =====================================================================
-- 1. Upgrade the Junction Table to support region-specific lore
-- =====================================================================
ALTER TABLE geo_species 
ADD COLUMN IF NOT EXISTS regional_description TEXT;

-- =====================================================================
-- 2. Region-Specific Flora (Crop) Lore Seeding
-- =====================================================================

-- PADDY RICE / GRAINS (c1000000-0000-0000-0000-000000000021)
UPDATE geo_species SET regional_description = 'An Giang belongs to the mighty Mekong Delta, where slow-moving rivers flood fields with ultra-rich natural mud. This turns the countryside into a massive, world-famous green blanket of thirsty rice fields!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000021' AND target_id = (SELECT id FROM provinces WHERE slug = 'an-giang');

UPDATE geo_species SET regional_description = 'Did you know the people of Can Tho have been farming rice on the delta banks for hundreds of years? The endless water channels make it easy to flood fields so the rice stalks can swim and grow tall!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000021' AND target_id = (SELECT id FROM provinces WHERE slug = 'can-tho');

UPDATE geo_species SET regional_description = 'Even near the bustling capital city of Ha Noi, farmers find rich river dirt along the Red River delta to plant deep green rice paddies that feed millions of families every day!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000021' AND target_id = (SELECT id FROM provinces WHERE slug = 'ha-noi');

UPDATE geo_species SET regional_description = 'The coastal plains of Hai Phong are warm and windy, giving paddy fields the perfect balance of river water and bright sunshine to make the grains extra plump!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000021' AND target_id = (SELECT id FROM provinces WHERE slug = 'hai-phong');

UPDATE geo_species SET regional_description = 'Bac Ninh combines ancient farming skills with its beautiful river networks to keep traditional, delicious sticky rice grains growing right next to modern industrial zones!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000021' AND target_id = (SELECT id FROM provinces WHERE slug = 'bac-ninh');


-- COFFEE PLANT (c1000000-0000-0000-0000-000000000005)
UPDATE geo_species SET regional_description = 'Welcome to the Coffee Capital! The rich, red volcanic dirt (basaltic soil) and cool highland breezes of Dak Lak make this the perfect place to grow millions of coffee berries.'
WHERE species_id = 'c1000000-0000-0000-0000-000000000005' AND target_id = (SELECT id FROM provinces WHERE slug = 'dak-lak');

UPDATE geo_species SET regional_description = 'Gia Lai features wide, elevated volcanic plateaus where coffee trees drink up bright sunlight by day and enjoy crisp, cool mountain air by night!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000005' AND target_id = (SELECT id FROM provinces WHERE slug = 'gia-lai');

UPDATE geo_species SET regional_description = 'In chilly Lam Dong, coffee plants grow slowly and happily on beautiful mountainsides, producing high-value, aromatic beans that coffee lovers enjoy all over the world!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000005' AND target_id = (SELECT id FROM provinces WHERE slug = 'lam-dong');


-- TEA LEAVES (c1000000-0000-0000-0000-000000000020)
UPDATE geo_species SET regional_description = 'The cool, misty mountain air of Thai Nguyen helps grow the most famous green tea in Vietnam! Farmers carefully hand-pick the youngest, sweet leaves from terraced steps.'
WHERE species_id = 'c1000000-0000-0000-0000-000000000020' AND target_id = (SELECT id FROM provinces WHERE slug = 'thai-nguyen');

UPDATE geo_species SET regional_description = 'High up on the dramatic, steep mountain ridges of Lai Chau, wild and ancient tea bushes hide in the fog, gathering natural minerals from deep inside the mountain dirt!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000020' AND target_id = (SELECT id FROM provinces WHERE slug = 'lai-chau');


-- PALM / COCONUT (c1000000-0000-0000-0000-000000000015)
UPDATE geo_species SET regional_description = 'Welcome to the Kingdom of Coconuts! The islands and sandy riverbanks of Vinh Long are packed with millions of tropical coconut palms that love the humid delta water.'
WHERE species_id = 'c1000000-0000-0000-0000-000000000015' AND target_id = (SELECT id FROM provinces WHERE slug = 'vinh-long');

UPDATE geo_species SET regional_description = 'Down at the wild, watery tip of Vietnam, Ca Mau palms grow directly on mangrove boundaries where they help hold the coastal soil against sea waves!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000015' AND target_id = (SELECT id FROM provinces WHERE slug = 'ca-mau');


-- DURIAN & MANGO (c1000000-0000-0000-0000-000000000008 / c1000000-0000-0000-0000-000000000012)
UPDATE geo_species SET regional_description = 'Durian trees love the fertile, deep ground of Dong Nai. The tropical weather turns their spiky fruits into super sweet, custard-like treasures!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000008' AND target_id = (SELECT id FROM provinces WHERE slug = 'dong-nai');

UPDATE geo_species SET regional_description = 'Dong Thap sits right on the sandy plains where hot sun and pure river water make their sweet, fiberless mangoes grow perfectly for global export!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000012' AND target_id = (SELECT id FROM provinces WHERE slug = 'dong-thap');


-- BLACK PEPPER & CASSAVA (c1000000-0000-0000-0000-000000000001 / c1000000-0000-0000-0000-000000000003)
UPDATE geo_species SET regional_description = 'The spicy pepper vines of Quang Tri twist tightly around tall poles, soaking up hot winds to turn their tiny berries into aromatic, punchy peppercorns!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000001' AND target_id = (SELECT id FROM provinces WHERE slug = 'quang-tri');

UPDATE geo_species SET regional_description = 'Tay Ninh has very hot, dry soil, but the hardy Cassava root is a survival master! Factories here turn these underground roots into shiny tapioca pearls for your bubble tea!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000003' AND target_id = (SELECT id FROM provinces WHERE slug = 'tay-ninh');


-- DRAGONFRUIT & FRUIT ORCHARDS (c1000000-0000-0000-0000-000000000007 / c1000000-0000-0000-0000-000000000004)
UPDATE geo_species SET regional_description = 'Even inside Ho Chi Minh City limits, suburban sunny micro-climates host these crazy climbing cactus plants. Farmers use lightbulbs at night to help them grow fruit faster!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000007' AND target_id = (SELECT id FROM provinces WHERE slug = 'ho-chi-minh');

UPDATE geo_species SET regional_description = 'The cool mountain valleys around Hue shelter beautiful royal fruit orchards, growing sweet grapefruits and citrus varieties once picked exclusively for emperors!'
WHERE species_id = 'c1000000-0000-0000-0000-000000000004' AND target_id = (SELECT id FROM provinces WHERE slug = 'hue');


-- =====================================================================
-- 3. Region-Specific Fauna (Livestock) Lore Seeding
-- =====================================================================

-- DAIRY COWS (f1000000-0000-0000-0000-000000000002)
UPDATE geo_species SET regional_description = 'Moo! Up in the high, breezy cloud forests of Son La lies the famous Moc Chau plateau. The cool climate keeps dairy cows relaxed so they make tons of creamy fresh milk!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000002' AND target_id = (SELECT id FROM provinces WHERE slug = 'son-la');

UPDATE geo_species SET regional_description = 'Nghe An is home to some of the largest, high-tech eco-farms in Asia! Cows here listen to classical music and eat custom-blended grasses to produce award-winning milk.'
WHERE species_id = 'f1000000-0000-0000-0000-000000000002' AND target_id = (SELECT id FROM provinces WHERE slug = 'nghe-an');


-- WATER BUFFALO (f1000000-0000-0000-0000-000000000003)
UPDATE geo_species SET regional_description = 'Lai Chau has steep, muddy mountain slopes where giant steel tractors would get stuck. These massive water buffalo act as nature''s perfect 4x4 vehicles, helping families farm on high cliffs!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000003' AND target_id = (SELECT id FROM provinces WHERE slug = 'lai-chau');

UPDATE geo_species SET regional_description = 'In rugged Dien Bien, strong buffalo are highly respected friends of the family, helping carry heavy loads up winding rocky trails where roads don''t exist yet!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000003' AND target_id = (SELECT id FROM provinces WHERE slug = 'dien-bien');

UPDATE geo_species SET regional_description = 'Up on the ancient karst borders of Lang Son, thick-coated water buffalo love taking muddy baths in chilly mountain rivers to stay clean, healthy, and strong!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000003' AND target_id = (SELECT id FROM provinces WHERE slug = 'lang-son');


-- MEKONG DUCKS (f1000000-0000-0000-0000-000000000005)
UPDATE geo_species SET regional_description = 'Quack! Dong Thap is packed with wet marshlands and lily ponds. These ducks are superstar swimmers, marching through rice fields to gobble up pesky insects and snails for the farmers!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000005' AND target_id = (SELECT id FROM provinces WHERE slug = 'dong-thap');

UPDATE geo_species SET regional_description = 'In the floating networks of Vinh Long, huge duck flocks travel safely by boat between river islands, helping naturally fertilize orchard grounds along the way!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000005' AND target_id = (SELECT id FROM provinces WHERE slug = 'vinh-long');


-- DOMESTIC PIGS (f1000000-0000-0000-0000-000000000001)
UPDATE geo_species SET regional_description = 'Oink! Dong Nai is a massive agricultural giant. High-tech, clean modern barns here use automated feeding systems to raise healthy pigs that supply protein to the nearby cities.'
WHERE species_id = 'f1000000-0000-0000-0000-000000000001' AND target_id = (SELECT id FROM provinces WHERE slug = 'dong-nai');


-- POULTRY / CHICKEN (f1000000-0000-0000-0000-000000000004)
UPDATE geo_species SET regional_description = 'The hilly woodlands of Thanh Hoa allow chickens to run completely free-range through forest leaves, making them strong, healthy, and highly famous for premium quality egg production!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000004' AND target_id = (SELECT id FROM provinces WHERE slug = 'thanh-hoa');


-- MOUNTAIN GOATS (f1000000-0000-0000-0000-000000000006)
UPDATE geo_species SET regional_description = 'These nimble mountain goats have rubbery hooves that act like rock-climbing shoes! They easily bounce along the vertical limestone cliffs of Ninh Binh to munch on wild mountain herbs.'
WHERE species_id = 'f1000000-0000-0000-0000-000000000006' AND target_id = (SELECT id FROM provinces WHERE slug = 'ninh-binh');


-- SWIFTLETS (f1000000-0000-0000-0000-000000000007)
UPDATE geo_species SET regional_description = 'These amazing tiny birds sweep over the salty waves of Khanh Hoa, using their own shiny saliva to construct precious nests high up on coastal cave walls and custom birdhouses!'
WHERE species_id = 'f1000000-0000-0000-0000-000000000007' AND target_id = (SELECT id FROM provinces WHERE slug = 'khanh-hoa');