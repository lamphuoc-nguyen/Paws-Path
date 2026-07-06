-- =============================================================================
-- V6__add_earth_schema.sql — Khởi tạo cấu trúc bảng cho tính năng Bản đồ (Earth CMS)
-- =============================================================================

-- ── Nhánh 1: Core Geography (Địa lý cốt lõi) ─────────────────────────────────

CREATE TABLE continents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326)
);
CREATE INDEX idx_continents_geom ON continents USING GIST (geom);

CREATE TABLE countries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    continent_id UUID NOT NULL REFERENCES continents(id),
    iso2 VARCHAR(2) UNIQUE NOT NULL,
    iso3 VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326) -- <--- ADD SPATIAL DATA RIGHT INTO CORE
);
CREATE INDEX idx_countries_geom ON countries USING GIST (geom);

CREATE TABLE provinces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID NOT NULL REFERENCES countries(id),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326) -- <--- ADD SPATIAL DATA RIGHT INTO CORE
);
CREATE INDEX idx_provinces_geom ON provinces USING GIST (geom);

-- ── Nhánh 2: Advanced Geo-Data DBML (Từ điển gốc & Đa hình) ────────────────

-- 2.1 Bảng Master Data (Từ điển Lookup)
CREATE TABLE lu_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    color_code VARCHAR(20),
    description TEXT
);

CREATE TABLE lu_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    icon_url VARCHAR(500),
    description TEXT
);

CREATE TABLE lu_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'FLORA' hoặc 'FAUNA'
    icon_url VARCHAR(500),
    description TEXT
);

-- 2.2 Bảng Junction (Liên kết đa hình)
-- target_type sẽ chứa 'CONTINENT', 'COUNTRY', hoặc 'PROVINCE'
CREATE TABLE geo_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    climate_id UUID NOT NULL REFERENCES lu_climates(id)
);
CREATE INDEX idx_geo_climates_target ON geo_climates(target_type, target_id);

CREATE TABLE geo_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    mineral_id UUID NOT NULL REFERENCES lu_minerals(id)
);
CREATE INDEX idx_geo_minerals_target ON geo_minerals(target_type, target_id);

CREATE TABLE geo_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    species_id UUID NOT NULL REFERENCES lu_species(id)
);
CREATE INDEX idx_geo_species_target ON geo_species(target_type, target_id);

-- 2.3 Time-series Data (Lịch sử thống kê)
CREATE TABLE geo_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    year INT NOT NULL,
    population BIGINT,
    gdp DOUBLE PRECISION,
    forest_area DOUBLE PRECISION
);
CREATE INDEX idx_geo_statistics_target ON geo_statistics(target_type, target_id);
