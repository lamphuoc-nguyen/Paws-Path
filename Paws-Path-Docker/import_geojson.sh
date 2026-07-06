#!/bin/bash
set -e

# Chạy script này TRÊN DROPLET (không phải máy local), sau khi đã ssh vào server:
#   cd /opt/PawsPath/Paws-Path-Docker
#   ./import_geojson.sh
#
# Script đọc credentials từ file .env cùng thư mục, không hardcode nữa.

set -a
source .env
set +a

DB_NAME="${POSTGRES_DB}"
DB_USER="${POSTGRES_USER}"
DB_PASS="${POSTGRES_PASSWORD}"

GEOJSON_FILE="../frontend-app/public/data/ne_10m_admin_1_states_provinces.json"
CONTAINER="pawspath-db"

echo "Copying GeoJSON vào container..."
docker cp "$GEOJSON_FILE" "$CONTAINER":/tmp/provinces.json

echo "Importing GeoJSON vào temp_provinces (dùng gdal-bin đã có sẵn trong image postgres)..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  ogr2ogr -f "PostgreSQL" PG:"host=localhost port=5432 dbname=$DB_NAME user=$DB_USER password=$DB_PASS" \
  /tmp/provinces.json \
  -nln temp_provinces \
  -overwrite \
  -lco GEOMETRY_NAME=wkb_geometry

echo "Updating provinces table với dữ liệu geometry..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  psql -U "$DB_USER" -d "$DB_NAME" -c "
    UPDATE provinces p
    SET boundary = ST_Multi(ST_SetSRID(t.wkb_geometry, 4326)::geometry)
    FROM temp_provinces t
    WHERE p.name = t.name OR p.code = t.iso_3166_2;
  "

echo "Dropping temp_provinces table..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  psql -U "$DB_USER" -d "$DB_NAME" -c "DROP TABLE IF EXISTS temp_provinces;"

echo "Cleaning up temp file trong container..."
docker exec "$CONTAINER" rm -f /tmp/provinces.json

echo "Done!"