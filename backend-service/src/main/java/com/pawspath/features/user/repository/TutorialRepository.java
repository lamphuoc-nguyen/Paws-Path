package com.pawspath.features.user.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Whether the player has finished or skipped the first-run tutorial (user_tutorial). */
@Repository
@RequiredArgsConstructor
public class TutorialRepository {

    private final NamedParameterJdbcTemplate jdbc;

    /** DONE or SKIPPED, empty when the player hasn't seen it. */
    public Optional<String> outcome(UUID userId) {
        List<String> rows = jdbc.queryForList("SELECT outcome FROM user_tutorial WHERE user_id = :userId",
                Map.of("userId", userId), String.class);
        return rows.stream().findFirst();
    }

    public void save(UUID userId, String outcome) {
        jdbc.update("""
                INSERT INTO user_tutorial (user_id, outcome) VALUES (:userId, :outcome)
                ON CONFLICT (user_id) DO UPDATE SET outcome = EXCLUDED.outcome, seen_at = NOW()
                """, Map.of("userId", userId, "outcome", outcome));
    }

    public void clear(UUID userId) {
        jdbc.update("DELETE FROM user_tutorial WHERE user_id = :userId", Map.of("userId", userId));
    }
}
