package com.pawspath.features.user.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Event storage: claimed rewards, and counts of what the player did during an event. */
@Repository
@RequiredArgsConstructor
public class EventRepository {

    private final NamedParameterJdbcTemplate jdbc;

    /** Codes of the rewards the player claimed in an event (missions and PRIZE). */
    public Set<String> claims(UUID userId, String eventCode) {
        Set<String> out = new HashSet<>();
        jdbc.query("SELECT claim_code FROM user_event_claims WHERE user_id = :userId AND event_code = :event",
                Map.of("userId", userId, "event", eventCode), rs -> {
                    out.add(rs.getString("claim_code"));
                });
        return out;
    }

    /** Records a claim. Returns false (changing nothing) when it was already claimed. */
    public boolean insertClaim(UUID userId, String eventCode, String claimCode) {
        return jdbc.update("""
                INSERT INTO user_event_claims (user_id, event_code, claim_code) VALUES (:userId, :event, :claim)
                ON CONFLICT DO NOTHING
                """, new MapSqlParameterSource().addValue("userId", userId).addValue("event", eventCode)
                .addValue("claim", claimCode)) > 0;
    }

    /** Landmarks stamped in [from, to). */
    public int countStamps(UUID userId, Instant from, Instant to) {
        return count("SELECT COUNT(*) FROM user_landmark_stamps WHERE user_id = :userId AND stamped_at >= :from AND stamped_at < :to",
                range(userId, from, to));
    }

    /** Hidden wonders found in [from, to). */
    public int countWonderFinds(UUID userId, Instant from, Instant to) {
        return count("SELECT COUNT(*) FROM user_wonder_finds WHERE user_id = :userId AND found_at >= :from AND found_at < :to",
                range(userId, from, to));
    }

    /** Finished review games of a mode (MAP = Memory Trip, QUIZ = Memory Quiz) in [from, to). */
    public int countReviewGames(UUID userId, String mode, Instant from, Instant to) {
        return count("""
                SELECT COUNT(*) FROM user_review_trips
                WHERE user_id = :userId AND mode = :mode AND finished_at >= :from AND finished_at < :to
                """, range(userId, from, to).addValue("mode", mode));
    }

    private static MapSqlParameterSource range(UUID userId, Instant from, Instant to) {
        return new MapSqlParameterSource().addValue("userId", userId)
                .addValue("from", Timestamp.from(from)).addValue("to", Timestamp.from(to));
    }

    private int count(String sql, MapSqlParameterSource params) {
        Integer n = jdbc.queryForObject(sql, params, Integer.class);
        return n == null ? 0 : n;
    }
}
