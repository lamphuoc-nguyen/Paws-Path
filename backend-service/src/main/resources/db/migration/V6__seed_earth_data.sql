-- V6__seed_earth_data.sql

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM continents LIMIT 1) THEN

        -- 1. Seed Dictionaries
        INSERT INTO lu_climates (id, name, color_code, description) VALUES
            ('c1111111-1111-1111-1111-111111111111', 'Nhiệt đới gió mùa', '#FF5733', 'Khí hậu nhiệt đới với mùa mưa và mùa khô rõ rệt.');

        INSERT INTO lu_minerals (id, name, icon_url, description) VALUES
            ('b1111111-1111-1111-1111-111111111111', 'Bauxite', 'icons/bauxite.png', 'Quặng nhôm chính.'),
            ('b2222222-2222-2222-2222-222222222222', 'Cà phê', 'icons/coffee.png', 'Cây công nghiệp lâu năm, đặc sản Tây Nguyên.');

        INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
            ('f1111111-1111-1111-1111-111111111111', 'Voi Bản Đôn', 'FAUNA', 'icons/elephant.png', 'Biểu tượng của Tây Nguyên, Việt Nam.');

        -- 2. Seed Continents
        INSERT INTO continents (id, code, name, slug, center_lat, center_lng) VALUES
            ('a1111111-1111-1111-1111-111111111111', 'AS', 'Châu Á', 'chau-a', 34.0479, 100.6197);

        -- 3. Seed Countries (Injecting Vietnam here so the Province script can find it!)
        INSERT INTO countries (id, continent_id, iso2, iso3, name, slug, center_lat, center_lng, geom)
        SELECT 
            uuid_generate_v4(),
            (SELECT id FROM continents LIMIT 1), 
            'VN', 
            'VNM', 
            'Vietnam', 
            'viet-nam', 
            14.0583, 
            108.2772, 
            wkb_geometry
        FROM temp_countries 
        WHERE adm0_a3 = 'VNM'
        ON CONFLICT (iso2) DO NOTHING;

        -- 4. Seed 34 Provinces Dynamically
        INSERT INTO provinces (id, country_id, code, name, slug, center_lat, center_lng, geom)   
        SELECT
            uuid_generate_v4(), 
            (SELECT id FROM countries WHERE iso2 = 'VN' LIMIT 1), -- Look up by ISO2 code
            'VN-' || UPPER(SUBSTRING(province_name FROM 1 FOR 2)) || '-' || ROW_NUMBER() OVER (ORDER BY province_name), 
            province_name,
            LOWER(REPLACE(province_name, ' ', '-')), 
            ST_Y(ST_Centroid(geom)), 
            ST_X(ST_Centroid(geom)), 
            geom 
        FROM vietnam_provinces_2025;

    END IF;
END $$;