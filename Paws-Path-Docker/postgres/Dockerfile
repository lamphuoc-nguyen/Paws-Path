FROM postgis/postgis:16-3.4

# Update and install GDAL tools. The base image is Debian bullseye, which is now archived
# upstream: its apt.postgresql.org repository (pgdg, not needed for gdal-bin) is gone and its
# security updates moved to archive.debian.org. Without these two fixes apt fails and the image
# (also used by the integration tests) can't be built.
RUN rm -f /etc/apt/sources.list.d/pgdg.list \
    && sed -i 's#http://deb.debian.org/debian-security#http://archive.debian.org/debian-security#' /etc/apt/sources.list \
    && apt-get update && apt-get install -y gdal-bin && rm -rf /var/lib/apt/lists/*
