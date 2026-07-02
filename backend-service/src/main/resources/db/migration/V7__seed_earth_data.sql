-- =============================================================================
-- V7__seed_earth_data.sql — Nạp dữ liệu mẫu ban đầu cho Bản đồ
-- =============================================================================

-- Dùng DO block để an toàn khi chạy lại
DO $$
BEGIN

    -- Chỉ seed data nếu bảng continents chưa có dữ liệu
    IF NOT EXISTS (SELECT 1 FROM continents LIMIT 1) THEN

        -- =========================================================================
        -- 1. Master Data (Từ điển)
        -- =========================================================================

        -- Khí hậu (Climates)
        INSERT INTO lu_climates (id, name, color_code, description) VALUES
            ('c1111111-1111-1111-1111-111111111111', 'Nhiệt đới gió mùa', '#FF5733', 'Khí hậu nhiệt đới với mùa mưa và mùa khô rõ rệt.'),
            ('c2222222-2222-2222-2222-222222222222', 'Ôn đới', '#33FF57', 'Khí hậu ôn hòa, phân chia 4 mùa rõ rệt.'),
            ('c3333333-3333-3333-3333-333333333333', 'Hoang mạc', '#FFD700', 'Khí hậu khô hạn, lượng mưa cực thấp.');

        -- Khoáng sản / Nông sản (Minerals)
        INSERT INTO lu_minerals (id, name, icon_url, description) VALUES
            ('b1111111-1111-1111-1111-111111111111', 'Bauxite', 'icons/bauxite.png', 'Quặng nhôm chính.'),
            ('b2222222-2222-2222-2222-222222222222', 'Cà phê', 'icons/coffee.png', 'Cây công nghiệp lâu năm, đặc sản Tây Nguyên.'),
            ('b3333333-3333-3333-3333-333333333333', 'Dầu mỏ', 'icons/oil.png', 'Vàng đen, tập trung nhiều ở thềm lục địa.');

        -- Động/Thực vật (Species)
        INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
            ('f1111111-1111-1111-1111-111111111111', 'Voi Bản Đôn', 'FAUNA', 'icons/elephant.png', 'Biểu tượng của Tây Nguyên, Việt Nam.'),
            ('f2222222-2222-2222-2222-222222222222', 'Hoa Sen', 'FLORA', 'icons/lotus.png', 'Quốc hoa của Việt Nam.');

        -- =========================================================================
        -- 2. Core Geography (Địa lý cốt lõi)
        -- =========================================================================

        -- Châu lục (Continents)
        INSERT INTO continents (id, code, name, slug, center_lat, center_lng, bounding_box) VALUES
            ('a1111111-1111-1111-1111-111111111111', 'AS', 'Châu Á', 'chau-a', 34.0479, 100.6197, '[26.0, 9.0, 169.0, 81.0]'),
            ('a2222222-2222-2222-2222-222222222222', 'EU', 'Châu Âu', 'chau-au', 54.5260, 15.2551, '[-31.0, 34.0, 69.0, 81.0]');

        -- Quốc gia (Countries)
        INSERT INTO countries (id, continent_id, iso2, iso3, name, slug, center_lat, center_lng, bounding_box) VALUES
            ('d1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'VN', 'VNM', 'Việt Nam', 'viet-nam', 14.0583, 108.2772, '[102.14, 8.56, 109.46, 23.39]'),
            ('d2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'JP', 'JPN', 'Nhật Bản', 'nhat-ban', 36.2048, 138.2529, '[122.93, 24.04, 153.98, 45.55]');

        -- Tỉnh/Thành phố (Provinces) - Mẫu 1 vài tỉnh của VN
        INSERT INTO provinces (id, country_id, code, name, slug, center_lat, center_lng) VALUES
            ('e1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'VN-HN', 'Hà Nội', 'ha-noi', 21.0285, 105.8542),
            ('e2222222-2222-2222-2222-222222222222', 'd1111111-1111-1111-1111-111111111111', 'VN-SG', 'Hồ Chí Minh', 'ho-chi-minh', 10.8231, 106.6297),
            ('e3333333-3333-3333-3333-333333333333', 'd1111111-1111-1111-1111-111111111111', 'VN-66', 'Đắk Lắk', 'dak-lak', 12.6667, 108.0333);

        -- =========================================================================
        -- 3. Junction Tables (Gắn kết dữ liệu)
        -- =========================================================================

        -- Khí hậu của Việt Nam (Nhiệt đới gió mùa)
        INSERT INTO geo_climates (target_type, target_id, climate_id) VALUES
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111');

        -- Khoáng sản của Đắk Lắk (Bauxite, Cà phê)
        INSERT INTO geo_minerals (target_type, target_id, mineral_id) VALUES
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'b1111111-1111-1111-1111-111111111111'),
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'b2222222-2222-2222-2222-222222222222');

        -- Sinh học của Đắk Lắk (Voi Bản Đôn) và Việt Nam (Hoa Sen)
        INSERT INTO geo_species (target_type, target_id, species_id) VALUES
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'f1111111-1111-1111-1111-111111111111'),
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 'f2222222-2222-2222-2222-222222222222');

        -- Dữ liệu thống kê mẫu của Việt Nam năm 2023
        INSERT INTO geo_statistics (target_type, target_id, year, population, gdp, forest_area) VALUES
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 2023, 100300000, 430.0, 14.8);

    END IF;

END $$;
