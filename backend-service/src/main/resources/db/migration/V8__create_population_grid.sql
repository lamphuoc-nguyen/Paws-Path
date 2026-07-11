CREATE TABLE population_grid (
    id BIGSERIAL PRIMARY KEY,
    province_id UUID REFERENCES provinces(id) ON DELETE CASCADE,
    density_val INT NOT NULL, -- Population count inside this tiny cell
    geom GEOMETRY(MultiPolygon, 4326) NOT NULL
);

-- Crucial for sub-second performance when querying spatial data
CREATE INDEX idx_population_grid_geom ON population_grid USING gist(geom);
CREATE INDEX idx_population_grid_province ON population_grid(province_id);