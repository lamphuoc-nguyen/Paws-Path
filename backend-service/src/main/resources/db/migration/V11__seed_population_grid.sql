-- V11__seed_population_grid.sql
SELECT setseed(0.42);

INSERT INTO population_grid (province_id, density_val, geom)
SELECT
    p.id AS province_id,
    -- THE FIX: Divide population by 625 instead of 25 because we now have 625 cells
    GREATEST(1, ROUND((p.population / 625.0) * (0.4 + 1.2 * random()))::int) AS density_val,
    
    ST_Multi(ST_Intersection(
        p.geom, 
        ST_MakeEnvelope(
            ST_XMin(bounds.bbox) + (col * cell_w),
            ST_YMin(bounds.bbox) + (row * cell_h),
            ST_XMin(bounds.bbox) + ((col + 1) * cell_w),
            ST_YMin(bounds.bbox) + ((row + 1) * cell_h),
            4326
        )
    )) AS geom
FROM provinces p
-- THE FIX: Increase series to 24 to create a 25x25 grid
CROSS JOIN generate_series(0, 24) AS col
CROSS JOIN generate_series(0, 24) AS row
CROSS JOIN LATERAL (
    SELECT
        ST_Envelope(p.geom)                         AS bbox,
        -- THE FIX: Divide width and height by 25.0
        (ST_XMax(p.geom) - ST_XMin(p.geom)) / 25.0  AS cell_w,
        (ST_YMax(p.geom) - ST_YMin(p.geom)) / 25.0  AS cell_h
) AS bounds
WHERE p.geom IS NOT NULL
  AND p.population IS NOT NULL
  AND p.population > 0
  AND ST_Intersects(
        p.geom,
        ST_MakeEnvelope(
            ST_XMin(bounds.bbox) + (col * cell_w),
            ST_YMin(bounds.bbox) + (row * cell_h),
            ST_XMin(bounds.bbox) + ((col + 1) * cell_w),
            ST_YMin(bounds.bbox) + ((row + 1) * cell_h),
            4326
        )
  );

REFRESH MATERIALIZED VIEW mv_province_population_density;