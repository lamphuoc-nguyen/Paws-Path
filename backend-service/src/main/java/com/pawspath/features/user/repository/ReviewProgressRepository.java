package com.pawspath.features.user.repository;

import com.pawspath.features.user.dto.ReviewProgressDtos;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * Review progress counts for many students in one query (a whole class at once). Counts only, no
 * catalogues: review and quiz cards only ever exist for things the student has learned.
 */
@Repository
@RequiredArgsConstructor
public class ReviewProgressRepository {

    private static final String SQL = """
            SELECT u.id,
                   (SELECT COUNT(*) FROM user_landmark_stamps s WHERE s.user_id = u.id) AS stamps,
                   (SELECT COUNT(*) FROM user_wonder_finds w WHERE w.user_id = u.id) AS wonders,
                   (SELECT COUNT(DISTINCT d.province_id) FROM user_discoveries d
                      JOIN provinces p ON p.slug = d.province_id
                     WHERE d.user_id = u.id AND p.center_lat IS NOT NULL) AS provinces,
                   (SELECT COUNT(*) FROM (
                        SELECT g.species_id FROM user_discoveries d
                          JOIN geo_species g ON g.id::text = d.interactable_id WHERE d.user_id = u.id
                        UNION
                        SELECT s.id FROM user_discoveries d
                          JOIN lu_species s ON s.name = d.interactable_id WHERE d.user_id = u.id) x) AS species,
                   (SELECT COUNT(*) FROM user_review_cards c WHERE c.user_id = u.id) AS places_reviewed,
                   (SELECT COUNT(*) FROM user_review_cards c WHERE c.user_id = u.id AND c.last_stars = 3) AS places_remembered,
                   (SELECT COUNT(*) FROM user_quiz_cards q WHERE q.user_id = u.id) AS things_practised,
                   (SELECT COUNT(*) FROM user_quiz_cards q WHERE q.user_id = u.id AND q.box >= :mastered) AS things_mastered,
                   (SELECT COUNT(*) FROM user_review_trips t WHERE t.user_id = u.id AND t.finished_at >= :weekAgo) AS sessions_week,
                   (SELECT MAX(t.finished_at) FROM user_review_trips t WHERE t.user_id = u.id) AS last_played,
                   (SELECT COUNT(*) FROM user_review_cards c WHERE c.user_id = u.id
                       AND c.last_stars = 3 AND c.last_played_at >= :weekAgo) AS places_fresh,
                   (SELECT COUNT(*) FROM user_quiz_cards q WHERE q.user_id = u.id
                       AND q.box >= :mastered AND q.last_played_at >= :weekAgo) AS things_fresh
            FROM users u
            WHERE u.id IN (:ids)
            """;

    private final NamedParameterJdbcTemplate jdbc;

    public List<ReviewProgressDtos.Summary> summaries(Collection<UUID> studentIds, int masteredLevel, Instant weekAgo) {
        if (studentIds.isEmpty()) return List.of();
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("ids", studentIds)
                .addValue("mastered", masteredLevel)
                .addValue("weekAgo", Timestamp.from(weekAgo));
        return jdbc.query(SQL, params, (rs, i) -> {
            int stamps = rs.getInt("stamps");
            int wonders = rs.getInt("wonders");
            int places = stamps + wonders + rs.getInt("provinces");
            int things = stamps + wonders + rs.getInt("species");
            Timestamp last = rs.getTimestamp("last_played");
            return new ReviewProgressDtos.Summary(
                    rs.getObject("id", UUID.class),
                    places,
                    rs.getInt("places_reviewed"),
                    rs.getInt("places_remembered"),
                    things,
                    rs.getInt("things_practised"),
                    rs.getInt("things_mastered"),
                    rs.getInt("sessions_week"),
                    last == null ? null : last.toInstant(),
                    Math.max(0, places - rs.getInt("places_fresh")),
                    Math.max(0, things - rs.getInt("things_fresh")));
        });
    }
}
