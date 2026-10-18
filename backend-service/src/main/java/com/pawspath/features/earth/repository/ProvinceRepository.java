package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Province;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProvinceRepository extends JpaRepository<Province, UUID> {
    Optional<Province> findBySlug(String slug);

    List<Province> findByCountryId(UUID countryId);

    @Query("SELECT p.slug FROM Province p")
    List<String> findAllProvinceSlugs();


    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', p.slug,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(p.geom, 0.01))::jsonb,
                        'properties', jsonb_build_object(
                            'name', p.name,
                            'code', p.code,
                            'slug', p.slug,
                            'center_lat', p.center_lat,
                            'center_lng', p.center_lng,
                            'region', LOWER(p.region_code)
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM provinces p
            JOIN countries c ON p.country_id = c.id
            WHERE c.slug = :countrySlug AND p.geom IS NOT NULL
            """, nativeQuery = true)
    String getProvincesGeoJsonByCountrySlug(@Param("countrySlug") String countrySlug);

    // ─── Phase 2: Population Density Grid GeoJSON ───────────────────────────
    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', pg.id,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(pg.geom, 0.001))::jsonb,
                        'properties', jsonb_build_object(
                            'density_val', pg.density_val
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM population_grid pg
            JOIN provinces p ON pg.province_id = p.id
            WHERE p.slug = :provinceSlug AND pg.geom IS NOT NULL
            """, nativeQuery = true)
    String getPopulationDensityGeoJson(@Param("provinceSlug") String provinceSlug);

    @Query(value = """
                SELECT COALESCE(
                    (
                        SELECT jsonb_build_object(
                            'type', 'FeatureCollection',
                            'features', COALESCE(
                                jsonb_agg(
                                    jsonb_build_object(
                                        'type', 'Feature',
                                        'geometry', ST_AsGeoJSON(mv.geom)::jsonb,
                                        'properties', jsonb_build_object('density_val', mv.density_val)
                                    )
                                ) FILTER (WHERE mv.geom IS NOT NULL),
                                '[]'::jsonb
                            )
                        )::text
                        FROM mv_province_population_density mv
                        WHERE mv.slug = :slug
                    ),
                    '{"type":"FeatureCollection","features":[]}'
                )
            """, nativeQuery = true)
    String getPopulationDensityGeoJsonBySlug(@Param("slug") String slug);

    @Query(value = "SELECT COUNT(*) FROM provinces p JOIN countries c ON c.id = p.country_id WHERE c.slug = :country",
            nativeQuery = true)
    long countInCountry(@Param("country") String countrySlug);

    /** Countries that have provinces to explore. */
    @Query(value = "SELECT COUNT(DISTINCT country_id) FROM provinces", nativeQuery = true)
    long countExplorableCountries();

    @Query(value = """
            SELECT COUNT(DISTINCT p.country_id) FROM provinces p
            JOIN countries c ON c.id = p.country_id
            JOIN continents ct ON ct.id = c.continent_id
            WHERE ct.code = :continent
            """, nativeQuery = true)
    long countExplorableCountriesIn(@Param("continent") String continentCode);
}