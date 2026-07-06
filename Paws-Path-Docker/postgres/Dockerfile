FROM postgis/postgis:16-3.4

# Update and install GDAL tools
RUN apt-get update && apt-get install -y gdal-bin && rm -rf /var/lib/apt/lists/*