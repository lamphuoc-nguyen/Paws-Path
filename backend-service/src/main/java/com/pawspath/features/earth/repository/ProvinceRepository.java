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

    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', p.slug,
                        'geometry', ST_AsGeoJSON(p.geom)::jsonb,
                        'properties', jsonb_build_object(
                            'name', p.name,
                            'code', p.code
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM provinces p
            JOIN countries c ON p.country_id = c.id
            WHERE c.slug = :countrySlug AND p.geom IS NOT NULL
            """, nativeQuery = true)
    String getProvincesGeoJsonByCountrySlug(@Param("countrySlug") String countrySlug);
}
