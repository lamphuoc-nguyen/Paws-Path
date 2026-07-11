import os
import time
from itertools import islice
import rasterio
from rasterio.mask import mask
from rasterio.features import shapes
import geopandas as gpd
import pandas as pd
from shapely.geometry import shape
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

# ─── DATABASE CONFIGURATION ──────────────────────────────────────────────────
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASS = os.getenv("DB_PASS", "123")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "pawspath_db")

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
TIFF_PATH = os.path.join("data", "vnm_pop_2025_CN_100m_R2025A_v1.tif")

# Helper function to consume a generator in chunks
def chunked_iterable(iterable, size):
    it = iter(iterable)
    while True:
        chunk = list(islice(it, size))
        if not chunk:
            break
        yield chunk

def main():
    print("🚀 Starting Memory-Safe WorldPop Ingestion Pipeline...")
    
    if not os.path.exists(TIFF_PATH):
        print(f"❌ Error: Cannot find GeoTIFF file at {TIFF_PATH}")
        return

    engine = create_engine(DATABASE_URL)
    
    print("📡 Waiting for database migrations to complete...")
    for _ in range(60):
        try:
            with engine.connect() as conn:
                result = conn.execute(text(
                    "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'population_grid');"
                )).scalar()
                if result:
                    break
        except Exception:
            pass
        time.sleep(2)
    else:
        print("❌ Database not fully migrated (population_grid table missing) after 120 seconds.")
        return

    print("🧹 Truncating existing population_grid data...")
    try:
        with engine.begin() as conn:
            conn.execute(text("TRUNCATE TABLE population_grid;"))
        print("✅ Cleared synthetic data.")
    except Exception as e:
        print(f"⚠️ Warning: Could not truncate population_grid: {e}")

    print("📡 Fetching province boundaries from database...")
    try:
        provinces_gdf = gpd.read_postgis(
            "SELECT id AS province_id, name, slug, geom FROM provinces WHERE geom IS NOT NULL", 
            con=engine, 
            geom_col="geom"
        )
        if provinces_gdf.crs is None:
            provinces_gdf.set_crs(epsg=4326, inplace=True)
        print(f"✅ Loaded {len(provinces_gdf)} provinces.")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return

    print("📖 Opening GeoTIFF file...")
    with rasterio.open(TIFF_PATH) as src:
        
        for idx, province in provinces_gdf.iterrows():
            print(f"⏳ Processing [{idx + 1}/{len(provinces_gdf)}]: {province['name']} ({province['slug']})... ", end="", flush=True)
            
            try:
                prov_geom = [province['geom']]
                out_image, out_transform = mask(src, prov_geom, crop=True)
                band1 = out_image[0]
                
                pixel_mask = (band1 > 0) & (band1 != src.nodata)
                
                # Create the generator (DO NOT convert this to a list!)
                results_generator = (
                    {'density_val': int(val), 'geometry': shape(shp)}
                    for shp, val in shapes(band1, mask=pixel_mask, transform=out_transform)
                )
                
                total_inserted = 0
                CHUNK_SIZE = 2500 
                
                # Process the generator in exact chunks of 10,000
                for chunk in chunked_iterable(results_generator, CHUNK_SIZE):
                    
                    # 1. Build a small, memory-safe GeoDataFrame
                    prov_grid_gdf = gpd.GeoDataFrame(chunk, crs=src.crs)
                    prov_grid_gdf = prov_grid_gdf.to_crs(epsg=4326)
                    prov_grid_gdf['province_id'] = province['province_id']
                    prov_grid_gdf['geom'] = prov_grid_gdf['geometry'].apply(lambda g: g.wkb_hex)
                    
                    df_to_save = pd.DataFrame(prov_grid_gdf.drop(columns=['geometry']))
                    
                    # 2. Explicit Database Transaction Control
                    with Session(engine) as session:
                        try:
                            # Push the chunk using the active session connection
                            df_to_save.to_sql(
                                name='population_grid', 
                                con=session.connection(), 
                                if_exists='append', 
                                index=False,
                                method='multi'
                            )
                            # CRITICAL: Commit immediately to free Postgres RAM
                            session.commit()
                            total_inserted += len(df_to_save)
                            
                        except Exception as db_error:
                            # CRITICAL: Rollback to clear the "invalid transaction" lock
                            session.rollback()
                            raise db_error  # Pass the error up to trigger the sleep recovery
                
                if total_inserted == 0:
                    print("Skipped (No data points found).")
                else:
                    print(f"Done! Added {total_inserted} cells.")
                    
            except Exception as e:
                print(f"\n❌ Failed on {province['name']}: {e}")
                print("💤 OOM/Connection threshold hit. Sleeping for 5 seconds to let PostgreSQL recover...")
                time.sleep(5)

    print("🏗️ Building spatial cache for province population density...")
    with Session(engine) as session:
        try:
            session.execute(text("REFRESH MATERIALIZED VIEW mv_province_population_density;"))
            session.commit()
            print("✅ Spatial cache built successfully!")
        except Exception as e:
            session.rollback()
            print(f"❌ Failed to build spatial cache: {e}")

    print("🎉 All done! Your spatial map database is fully seeded.")

if __name__ == "__main__":
    main()