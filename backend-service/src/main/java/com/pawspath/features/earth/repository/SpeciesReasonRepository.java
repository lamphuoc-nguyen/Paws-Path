package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.SpeciesReasonDto;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

/** Reads species_place_reasons (V40) for one province. */
@Repository
@RequiredArgsConstructor
public class SpeciesReasonRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public List<SpeciesReasonDto> findByProvinceSlug(String slug) {
        return jdbc.query("""
                SELECT spr.species_id, qr.text_en, qr.text_vi, spr.fact_en, spr.fact_vi
                FROM species_place_reasons spr
                JOIN quiz_reasons qr ON qr.code = spr.reason_code
                WHERE spr.province_slug = :slug
                ORDER BY spr.species_id
                """, Map.of("slug", slug), (rs, i) -> new SpeciesReasonDto(
                rs.getString("species_id"), rs.getString("text_en"), rs.getString("text_vi"),
                rs.getString("fact_en"), rs.getString("fact_vi")));
    }
}
