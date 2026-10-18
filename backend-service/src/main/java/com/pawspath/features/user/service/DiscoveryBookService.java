package com.pawspath.features.user.service;

import com.pawspath.features.user.dto.DiscoveryBookDtos;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Discovery book. A species discovery is stored as user_discoveries.interactable_id = the
 * geo_species link id (one per province); older rows may hold the species name instead. Soil
 * layers use their fixed names.
 */
@Service
@RequiredArgsConstructor
public class DiscoveryBookService {

    /** Soil layer discovery ids, top to bottom (see GeologicalStratification LAYERS). */
    public static final List<String> LAYER_IDS = List.of(
            "Topsoil Horizon (A)", "Subsoil Horizon (B)", "Parent Material (C)", "Bedrock (R)");

    private static final String CATALOG_SQL = """
            SELECT s.id, s.name, s.type, s.icon_url, s.description, s.name_vi, s.description_vi,
                   p.slug, p.name AS province_name, c.iso2, ct.code AS continent
            FROM lu_species s
            LEFT JOIN geo_species g ON g.species_id = s.id AND g.target_type = 'PROVINCE'
            LEFT JOIN provinces p ON p.id = g.target_id
            LEFT JOIN countries c ON c.id = p.country_id
            LEFT JOIN continents ct ON ct.id = c.continent_id
            ORDER BY s.type, s.name, c.iso2, p.name
            """;

    /** The player's species discoveries (by link id, or legacy by name), one row per find. */
    private static final String FINDS_SQL = """
            SELECT DISTINCT s.id AS species_id, d.province_id, p.name AS province_name, d.discovered_at
            FROM user_discoveries d
            JOIN geo_species g ON g.id::text = d.interactable_id
            JOIN lu_species s ON s.id = g.species_id
            LEFT JOIN provinces p ON p.slug = d.province_id
            WHERE d.user_id = :userId
            UNION
            SELECT DISTINCT s.id, d.province_id, p.name, d.discovered_at
            FROM user_discoveries d
            JOIN lu_species s ON s.name = d.interactable_id
            LEFT JOIN provinces p ON p.slug = d.province_id
            WHERE d.user_id = :userId
            ORDER BY discovered_at
            """;

    private static final String LAYER_FINDS_SQL = """
            SELECT d.interactable_id, d.province_id, p.name AS province_name, d.discovered_at
            FROM user_discoveries d
            LEFT JOIN provinces p ON p.slug = d.province_id
            WHERE d.user_id = :userId AND d.interactable_id IN (:layers)
            ORDER BY d.discovered_at
            """;

    private final NamedParameterJdbcTemplate jdbc;

    @Transactional(readOnly = true)
    public DiscoveryBookDtos.Book getBook(UUID userId) {
        record Row(String name, String type, String icon, String description, String nameVi, String descriptionVi,
                   List<DiscoveryBookDtos.Place> places) {}
        Map<UUID, Row> catalog = new LinkedHashMap<>();
        jdbc.query(CATALOG_SQL, rs -> {
            UUID id = rs.getObject("id", UUID.class);
            Row row = catalog.computeIfAbsent(id, k -> {
                try {
                    return new Row(rs.getString("name"), rs.getString("type"), rs.getString("icon_url"),
                            rs.getString("description"), rs.getString("name_vi"), rs.getString("description_vi"),
                            new ArrayList<>());
                } catch (java.sql.SQLException e) {
                    throw new IllegalStateException(e);
                }
            });
            String slug = rs.getString("slug");
            if (slug != null) row.places().add(new DiscoveryBookDtos.Place(slug, rs.getString("province_name"),
                    rs.getString("iso2"), rs.getString("continent")));
        });

        Map<UUID, List<DiscoveryBookDtos.Find>> finds = new HashMap<>();
        jdbc.query(FINDS_SQL, Map.of("userId", userId), rs -> {
            finds.computeIfAbsent(rs.getObject("species_id", UUID.class), k -> new ArrayList<>())
                    .add(find(rs.getString("province_id"), rs.getString("province_name"), rs.getTimestamp("discovered_at")));
        });

        List<DiscoveryBookDtos.Entry> entries = new ArrayList<>();
        catalog.forEach((id, r) -> entries.add(new DiscoveryBookDtos.Entry(id, r.name(), r.type(), r.icon(), r.description(),
                List.copyOf(r.places()), finds.getOrDefault(id, List.of()), r.nameVi(), r.descriptionVi())));

        Map<String, List<DiscoveryBookDtos.Find>> layerFinds = new HashMap<>();
        jdbc.query(LAYER_FINDS_SQL, Map.of("userId", userId, "layers", LAYER_IDS), rs -> {
            layerFinds.computeIfAbsent(rs.getString("interactable_id"), k -> new ArrayList<>())
                    .add(find(rs.getString("province_id"), rs.getString("province_name"), rs.getTimestamp("discovered_at")));
        });
        List<DiscoveryBookDtos.Layer> layers = LAYER_IDS.stream()
                .map(id -> new DiscoveryBookDtos.Layer(id, layerFinds.getOrDefault(id, List.of())))
                .toList();

        return new DiscoveryBookDtos.Book(entries, layers);
    }

    /** Distinct species discovered per type (FLORA/FAUNA/MINERAL) — used by advancements. */
    @Transactional(readOnly = true)
    public Map<String, Integer> discoveredCountByType(UUID userId) {
        Map<String, Integer> counts = new HashMap<>();
        jdbc.query("""
                SELECT type, COUNT(DISTINCT id) AS n FROM (
                    SELECT s.id, s.type FROM user_discoveries d
                    JOIN geo_species g ON g.id::text = d.interactable_id
                    JOIN lu_species s ON s.id = g.species_id
                    WHERE d.user_id = :userId
                    UNION
                    SELECT s.id, s.type FROM user_discoveries d
                    JOIN lu_species s ON s.name = d.interactable_id
                    WHERE d.user_id = :userId
                ) found
                GROUP BY type
                """, Map.of("userId", userId), rs -> {
            counts.put(rs.getString("type"), rs.getInt("n"));
        });
        return counts;
    }

    /** Catalog size per type (FLORA/FAUNA/MINERAL). */
    @Transactional(readOnly = true)
    public Map<String, Integer> catalogCountByType() {
        Map<String, Integer> counts = new HashMap<>();
        jdbc.query("SELECT type, COUNT(*) AS n FROM lu_species GROUP BY type",
                rs -> {
                    counts.put(rs.getString("type"), rs.getInt("n"));
                });
        return counts;
    }

    /** Distinct soil layers discovered. */
    @Transactional(readOnly = true)
    public int discoveredLayerCount(UUID userId) {
        Integer n = jdbc.queryForObject(
                "SELECT COUNT(DISTINCT interactable_id) FROM user_discoveries WHERE user_id = :userId AND interactable_id IN (:layers)",
                Map.of("userId", userId, "layers", LAYER_IDS), Integer.class);
        return n == null ? 0 : n;
    }

    private static DiscoveryBookDtos.Find find(String slug, String name, Timestamp at) {
        return new DiscoveryBookDtos.Find(slug, name != null ? name : slug, at != null ? at.toLocalDateTime() : null);
    }
}
