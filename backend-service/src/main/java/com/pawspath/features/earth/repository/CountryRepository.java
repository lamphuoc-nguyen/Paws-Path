package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CountryRepository extends JpaRepository<Country, UUID> {
    Optional<Country> findBySlug(String slug);

    List<Country> findByContinentId(UUID continentId);

    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', c.slug,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(c.geom, 0.05))::jsonb,
                        'properties', jsonb_build_object(
                            'name', c.name,
                            'iso2', c.iso2,
                            'iso3', c.iso3
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM countries c
            WHERE c.continent_id = :continentId AND c.geom IS NOT NULL
            """, nativeQuery = true)
    String getCountriesGeoJsonByContinentId(@Param("continentId") UUID continentId);
}