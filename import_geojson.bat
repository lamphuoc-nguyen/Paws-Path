#!/bin/bash

# Database connection details
DB_NAME="pawspath_db"
DB_USER="postgres"
DB_PASS="123"
DB_HOST="localhost"
DB_PORT="5432"

# File paths
GEOJSON_FILE="frontend-app/public/data/ne_10m_admin_1_states_provinces.json"

export PGPASSWORD=$DB_PASS

echo "Importing GeoJSON into temp_provinces..."
ogr2ogr -f "PostgreSQL" PG:"host=$DB_HOST port=$DB_PORT dbname=$DB_NAME user=$DB_USER password=$DB_PASS" \
  "$GEOJSON_FILE" \
  -nln temp_provinces \
  -overwrite \
  -lco GEOMETRY_NAME=wkb_geometry

echo "Updating provinces table with geometry data..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  UPDATE provinces p
  SET boundary = ST_Multi(ST_SetSRID(t.wkb_geometry, 4326)::geometry)
  FROM temp_provinces t
  WHERE p.name = t.name OR p.code = t.iso_3166_2;
"

echo "Dropping temp_provinces table..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  DROP TABLE IF EXISTS temp_provinces;
"

echo "Done!"
