FROM python:3.10-slim

WORKDIR /app

# Install system dependencies required for geospatial libraries (rasterio, geopandas)
RUN apt-get update && apt-get install -y \
    gdal-bin \
    libgdal-dev \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Set env vars to help pip find GDAL
ENV CPLUS_INCLUDE_PATH=/usr/include/gdal
ENV C_INCLUDE_PATH=/usr/include/gdal

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ingest_worldpop.py .

CMD ["python", "ingest_worldpop.py"]
