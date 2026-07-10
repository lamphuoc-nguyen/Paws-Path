DROP MATERIALIZED VIEW IF EXISTS mv_province_population_density;

CREATE MATERIALIZED VIEW mv_province_population_density AS
SELECT 
    p.slug,
    pg.density_val,
    pg.geom 
FROM population_grid pg
JOIN provinces p ON pg.province_id = p.id;

CREATE INDEX idx_mv_prov_density_slug ON mv_province_population_density (slug);
CREATE INDEX idx_mv_prov_density_geom ON mv_province_population_density USING GIST (geom);