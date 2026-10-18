FROM postgres:16-trixie

# PostgreSQL 16 (unchanged, so existing data volumes keep working) on Debian 13, which still gets
# security updates. The postgis/postgis images for PostgreSQL 16 are stuck on Debian 11, whose
# repositories are archived and no longer patched. PostGIS comes from the PostgreSQL apt repository
# the base image already uses (init.sql creates the extension); GDAL's ogr2ogr loads the map shapes
# at first start (z_import_geo.sh). The image is also used by the integration tests.
RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-16-postgis-3 postgresql-16-postgis-3-scripts gdal-bin \
    && rm -rf /var/lib/apt/lists/*
