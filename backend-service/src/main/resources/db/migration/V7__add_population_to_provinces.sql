-- V7__add_population_to_provinces.sql (Updated)

ALTER TABLE provinces ADD COLUMN IF NOT EXISTS population BIGINT DEFAULT 0;

UPDATE provinces SET population = 14002598 WHERE slug = 'tp-ho-chi-minh';
UPDATE provinces SET population = 8807523  WHERE slug = 'ha-noi';
UPDATE provinces SET population = 4952238  WHERE slug = 'an-giang';
UPDATE provinces SET population = 4664124  WHERE slug = 'hai-phong';
UPDATE provinces SET population = 4491408  WHERE slug = 'dong-nai';
UPDATE provinces SET population = 4412264  WHERE slug = 'ninh-binh';
UPDATE provinces SET population = 4370046  WHERE slug = 'dong-thap';
UPDATE provinces SET population = 4324783  WHERE slug = 'thanh-hoa';
UPDATE provinces SET population = 4257581  WHERE slug = 'vin    h-long';
UPDATE provinces SET population = 4199824  WHERE slug = 'can-tho';
UPDATE provinces SET population = 4022638  WHERE slug = 'phu-tho';
UPDATE provinces SET population = 3872999  WHERE slug = 'lam-dong';
UPDATE provinces SET population = 3831694  WHERE slug = 'nghe-an';
UPDATE provinces SET population = 3619433  WHERE slug = 'bac-ninh';
UPDATE provinces SET population = 3583693  WHERE slug = 'gia-lai';
UPDATE provinces SET population = 3567943  WHERE slug = 'hung-yen';
UPDATE provinces SET population = 3346853  WHERE slug = 'dak-lak';
UPDATE provinces SET population = 3254170  WHERE slug = 'tay-ninh';
UPDATE provinces SET population = 3065628  WHERE slug = 'da-nang';
UPDATE provinces SET population = 2606672  WHERE slug = 'ca-mau';
UPDATE provinces SET population = 2243554  WHERE slug = 'khanh-hoa';
UPDATE provinces SET population = 2161755  WHERE slug = 'quang-ngai';
UPDATE provinces SET population = 1870845  WHERE slug = 'quang-tri';
UPDATE provinces SET population = 1865270  WHERE slug = 'tuyen-quang';
UPDATE provinces SET population = 1799489  WHERE slug = 'thai-nguyen';
UPDATE provinces SET population = 1778785  WHERE slug = 'lao-cai';
UPDATE provinces SET population = 1622901  WHERE slug = 'ha-tinh';
UPDATE provinces SET population = 1497447  WHERE slug = 'quang-ninh';
UPDATE provinces SET population = 1432986  WHERE slug = 'hue';
UPDATE provinces SET population = 1404587  WHERE slug = 'son-la';
UPDATE provinces SET population = 881384   WHERE slug = 'lang-son';
UPDATE provinces SET population = 673091   WHERE slug = 'dien-bien';
UPDATE provinces SET population = 573119   WHERE slug = 'cao-bang';
UPDATE provinces SET population = 512601   WHERE slug = 'lai-chau';