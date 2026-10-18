package com.pawspath.features.user.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Review games storage: per-place review stats, finished trips/quizzes and the explored provinces. */
@Repository
@RequiredArgsConstructor
public class ReviewTripRepository {

    /** How the player did last time on one place. */
    public record CardStats(int plays, int bestStars, int lastStars, Instant lastPlayedAt) {}

    /** A province the player explored, with how many things they found there, and its country's slug. */
    public record ExploredProvince(String slug, String name, double centerLat, double centerLng,
                                   String funFact, String funFactVi, int finds, String country) {}

    /** Where a guess landed relative to a province's outline. */
    public record ProvinceHit(boolean inside, double distanceKm) {}

    private final NamedParameterJdbcTemplate jdbc;

    /** Review stats keyed by {@code KIND:ref}. */
    public Map<String, CardStats> cards(UUID userId) {
        Map<String, CardStats> out = new HashMap<>();
        jdbc.query("""
                SELECT kind, ref, plays, best_stars, last_stars, last_played_at
                FROM user_review_cards WHERE user_id = :userId
                """, Map.of("userId", userId), rs -> {
            out.put(rs.getString("kind") + ":" + rs.getString("ref"), new CardStats(
                    rs.getInt("plays"), rs.getInt("best_stars"), rs.getInt("last_stars"),
                    rs.getTimestamp("last_played_at").toInstant()));
        });
        return out;
    }

    public List<ExploredProvince> exploredProvinces(UUID userId) {
        return jdbc.query("""
                SELECT p.slug, p.name, p.center_lat, p.center_lng, p.fun_facts[1] AS fun_fact,
                       p.fun_facts_vi[1] AS fun_fact_vi, COUNT(*) AS finds, c.slug AS country
                FROM user_discoveries d
                JOIN provinces p ON p.slug = d.province_id
                LEFT JOIN countries c ON c.id = p.country_id
                WHERE d.user_id = :userId AND p.center_lat IS NOT NULL AND p.center_lng IS NOT NULL
                GROUP BY p.slug, p.name, p.center_lat, p.center_lng, p.fun_facts, p.fun_facts_vi, c.slug
                ORDER BY p.slug
                """, Map.of("userId", userId), (rs, i) -> new ExploredProvince(
                rs.getString("slug"), rs.getString("name"), rs.getDouble("center_lat"), rs.getDouble("center_lng"),
                rs.getString("fun_fact"), rs.getString("fun_fact_vi"), rs.getInt("finds"), rs.getString("country")));
    }

    /** A province centre and its country's slug (decoy pins for easy mode). */
    public record ProvinceCentre(double lat, double lng, String country) {}

    /** Every province centre, with its country (decoy pins for easy mode). */
    public List<ProvinceCentre> provinceCentres() {
        return jdbc.query("""
                SELECT p.center_lat, p.center_lng, c.slug AS country
                FROM provinces p
                LEFT JOIN countries c ON c.id = p.country_id
                WHERE p.center_lat IS NOT NULL AND p.center_lng IS NOT NULL
                """, (rs, i) -> new ProvinceCentre(rs.getDouble("center_lat"), rs.getDouble("center_lng"), rs.getString("country")));
    }

    /** Whether the point is inside the province, and how far it is from its border (empty without an outline). */
    public Optional<ProvinceHit> provinceHit(String slug, double lat, double lng) {
        List<ProvinceHit> rows = jdbc.query("""
                SELECT ST_Contains(p.geom, pt) AS inside,
                       ST_Distance(p.geom::geography, pt::geography) / 1000.0 AS distance_km
                FROM provinces p, (SELECT ST_SetSRID(ST_MakePoint(:lng, :lat), 4326) AS pt) g
                WHERE p.slug = :slug AND p.geom IS NOT NULL
                """, new MapSqlParameterSource().addValue("slug", slug).addValue("lat", lat).addValue("lng", lng),
                (rs, i) -> new ProvinceHit(rs.getBoolean("inside"), rs.getDouble("distance_km")));
        return rows.stream().findFirst();
    }

    /** Serialises finishing trips per player, so the daily reward limit can't be raced. */
    public void lockUser(UUID userId) {
        jdbc.queryForList("SELECT id FROM users WHERE id = :userId FOR UPDATE", Map.of("userId", userId));
    }

    public void recordCard(UUID userId, String kind, String ref, int stars) {
        jdbc.update("""
                INSERT INTO user_review_cards (user_id, kind, ref, plays, best_stars, last_stars, last_played_at)
                VALUES (:userId, :kind, :ref, 1, :stars, :stars, NOW())
                ON CONFLICT (user_id, kind, ref) DO UPDATE SET
                    plays          = user_review_cards.plays + 1,
                    best_stars     = GREATEST(user_review_cards.best_stars, EXCLUDED.best_stars),
                    last_stars     = EXCLUDED.last_stars,
                    last_played_at = NOW()
                """, new MapSqlParameterSource().addValue("userId", userId).addValue("kind", kind)
                .addValue("ref", ref).addValue("stars", stars));
    }

    /** A quiz item's memory level (0-5) and history. */
    public record QuizStats(int box, int plays, int correct, Instant lastPlayedAt) {}

    /** Quiz memory levels keyed by {@code KIND:ref}. */
    public Map<String, QuizStats> quizCards(UUID userId) {
        Map<String, QuizStats> out = new HashMap<>();
        jdbc.query("""
                SELECT kind, ref, box, plays, correct, last_played_at
                FROM user_quiz_cards WHERE user_id = :userId
                """, Map.of("userId", userId), rs -> {
            out.put(rs.getString("kind") + ":" + rs.getString("ref"), new QuizStats(
                    rs.getInt("box"), rs.getInt("plays"), rs.getInt("correct"),
                    rs.getTimestamp("last_played_at").toInstant()));
        });
        return out;
    }

    public void recordQuizCard(UUID userId, String kind, String ref, int box, boolean correct) {
        jdbc.update("""
                INSERT INTO user_quiz_cards (user_id, kind, ref, box, plays, correct, last_played_at)
                VALUES (:userId, :kind, :ref, :box, 1, :right, NOW())
                ON CONFLICT (user_id, kind, ref) DO UPDATE SET
                    box            = EXCLUDED.box,
                    plays          = user_quiz_cards.plays + 1,
                    correct        = user_quiz_cards.correct + EXCLUDED.correct,
                    last_played_at = NOW()
                """, new MapSqlParameterSource().addValue("userId", userId).addValue("kind", kind)
                .addValue("ref", ref).addValue("box", box).addValue("right", correct ? 1 : 0));
    }

    /** Every province's name by slug (no geometry). */
    public Map<String, String> provinceNames() {
        Map<String, String> out = new LinkedHashMap<>();
        jdbc.query("SELECT slug, name FROM provinces ORDER BY name", rs -> {
            out.put(rs.getString("slug"), rs.getString("name"));
        });
        return out;
    }

    /** A natural region of Vietnam (V43), with a short description of its land. */
    public record Region(String code, String nameEn, String nameVi, String soilEn, String soilVi) {}

    /** Every region by code. */
    public Map<String, Region> regions() {
        Map<String, Region> out = new LinkedHashMap<>();
        jdbc.query("SELECT code, name_en, name_vi, soil_en, soil_vi FROM regions ORDER BY code", rs -> {
            out.put(rs.getString("code"), new Region(rs.getString("code"), rs.getString("name_en"),
                    rs.getString("name_vi"), rs.getString("soil_en"), rs.getString("soil_vi")));
        });
        return out;
    }

    /** Region code of each province that has one (Vietnam's), by slug. */
    public Map<String, String> provinceRegions() {
        Map<String, String> out = new LinkedHashMap<>();
        jdbc.query("SELECT slug, region_code FROM provinces WHERE region_code IS NOT NULL", rs -> {
            out.put(rs.getString("slug"), rs.getString("region_code"));
        });
        return out;
    }

    /** A short geographic reason, an answer button of a "why" quiz question. */
    public record QuizReason(String code, String family, String textEn, String textVi) {}

    /** Why a species does well in a province ({@code reasonCode}), with the explanation. */
    public record SpeciesPlaceReason(String speciesId, String provinceSlug, String reasonCode,
                                     String factEn, String factVi) {}

    /** Every "why" reason by code. */
    public Map<String, QuizReason> quizReasons() {
        Map<String, QuizReason> out = new LinkedHashMap<>();
        jdbc.query("SELECT code, family, text_en, text_vi FROM quiz_reasons ORDER BY code", rs -> {
            out.put(rs.getString("code"), new QuizReason(rs.getString("code"), rs.getString("family"),
                    rs.getString("text_en"), rs.getString("text_vi")));
        });
        return out;
    }

    /** Every species/province reason, keyed by {@code speciesId:provinceSlug}. */
    public Map<String, SpeciesPlaceReason> speciesPlaceReasons() {
        Map<String, SpeciesPlaceReason> out = new LinkedHashMap<>();
        jdbc.query("""
                SELECT species_id, province_slug, reason_code, fact_en, fact_vi
                FROM species_place_reasons ORDER BY species_id, province_slug
                """, rs -> {
            SpeciesPlaceReason r = new SpeciesPlaceReason(rs.getString("species_id"), rs.getString("province_slug"),
                    rs.getString("reason_code"), rs.getString("fact_en"), rs.getString("fact_vi"));
            out.put(r.speciesId() + ":" + r.provinceSlug(), r);
        });
        return out;
    }

    /** Trips of a mode (MAP or QUIZ) since {@code from} that paid a reward. */
    public int rewardedTripsSince(UUID userId, String mode, Instant from) {
        Integer n = jdbc.queryForObject("""
                SELECT COUNT(*) FROM user_review_trips
                WHERE user_id = :userId AND mode = :mode AND xp_awarded > 0 AND finished_at >= :from
                """, new MapSqlParameterSource().addValue("userId", userId).addValue("mode", mode)
                .addValue("from", Timestamp.from(from)), Integer.class);
        return n == null ? 0 : n;
    }

    /** {@code score} is stars for a map trip, right answers for a quiz. */
    public UUID insertTrip(UUID userId, String mode, int rounds, int score, int xpAwarded) {
        return jdbc.queryForObject("""
                INSERT INTO user_review_trips (user_id, mode, rounds, stars, xp_awarded)
                VALUES (:userId, :mode, :rounds, :stars, :xp)
                RETURNING id
                """, new MapSqlParameterSource().addValue("userId", userId).addValue("mode", mode)
                .addValue("rounds", rounds).addValue("stars", score).addValue("xp", xpAwarded), UUID.class);
    }
}
