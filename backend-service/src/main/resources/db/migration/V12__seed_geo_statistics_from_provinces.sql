-- V12__seed_geo_statistics_from_provinces.sql
-- Populates geo_statistics for all provinces that already have a population
-- value set on the provinces table (seeded in V7). Uses year 2023 as the
-- reference year. GDP is left NULL since it was not seeded separately.
--
-- This is the correct table that the /api/earth/entities/PROVINCE/{slug}/statistics
-- endpoint reads from. The provinces.population column (updated by V7) is a
-- denormalized convenience field and is NOT read by the statistics API.

INSERT INTO geo_statistics (id, target_type, target_id, year, population, gdp, forest_area)
SELECT
    uuid_generate_v4(),
    'PROVINCE',
    p.id,
    2023,
    p.population,
    NULL,
    NULL
FROM provinces p
WHERE p.population IS NOT NULL
  AND p.population > 0
  -- Avoid duplicate rows if migration is re-run on a partially-seeded DB
  AND NOT EXISTS (
      SELECT 1 FROM geo_statistics gs
      WHERE gs.target_type = 'PROVINCE'
        AND gs.target_id = p.id
        AND gs.year = 2023
  );
