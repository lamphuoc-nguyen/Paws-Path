#!/bin/bash
set -e
echo "🌍 Starting GeoJSON import..."

# Use simplified connection string without 'host=localhost'
# This forces usage of the local Unix socket which is always available
PG_CONN="dbname=$POSTGRES_DB user=$POSTGRES_USER password=$POSTGRES_PASSWORD"

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/ne_50m_admin_0_countries.json" \
  -nln temp_countries -overwrite

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/ne_10m_admin_1_states_provinces.json" \
  -nln temp_provinces -overwrite

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/Provinces.geojson" \
  -nln temp_vn_provinces_raw -overwrite -nlt PROMOTE_TO_MULTI -t_srs EPSG:4326

echo "🔄 Dissolving boundaries into 2025 34-province structure..."

psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "
-- 1. Create the final clean 34-province table
CREATE TABLE IF NOT EXISTS vietnam_provinces_2025 AS
SELECT 
    tinhthanh AS province_name,
    sapnhap AS merged_from,
    ST_Multi(ST_Union(wkb_geometry))::geometry(MultiPolygon, 4326) AS geom
FROM temp_vn_provinces_raw
GROUP BY tinhthanh, sapnhap;

-- 2. Performance index optimization
CREATE INDEX IF NOT EXISTS idx_vn_provinces_2025_geom 
ON vietnam_provinces_2025 USING GIST (geom);

-- 3. Clean up the raw staging table if you no longer need it
DROP TABLE IF EXISTS temp_vn_provinces_raw;
"

echo "✅ GeoJSON import and 2025 administrative merger complete!"