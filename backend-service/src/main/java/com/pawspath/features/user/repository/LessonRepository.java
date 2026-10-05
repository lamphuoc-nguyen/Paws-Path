package com.pawspath.features.user.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Geology lessons the player has finished (user_lessons). */
@Repository
@RequiredArgsConstructor
public class LessonRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public record Row(String code, int bestScore, int questions) {}

    public List<Row> findByUserId(UUID userId) {
        return jdbc.query("SELECT lesson_code, best_score, questions FROM user_lessons WHERE user_id = :userId",
                Map.of("userId", userId),
                (rs, i) -> new Row(rs.getString("lesson_code"), rs.getInt("best_score"), rs.getInt("questions")));
    }

    public long countByUserId(UUID userId) {
        Long n = jdbc.queryForObject("SELECT COUNT(*) FROM user_lessons WHERE user_id = :userId",
                Map.of("userId", userId), Long.class);
        return n == null ? 0 : n;
    }

    /** Records a first finish (returns 1) or keeps the better score of a repeat (returns 0). */
    public int complete(UUID userId, String code, int score, int questions) {
        Map<String, Object> params = Map.of("userId", userId, "code", code, "score", score, "questions", questions);
        int inserted = jdbc.update("""
                INSERT INTO user_lessons (user_id, lesson_code, best_score, questions)
                VALUES (:userId, :code, :score, :questions)
                ON CONFLICT (user_id, lesson_code) DO NOTHING
                """, params);
        if (inserted == 0) {
            jdbc.update("""
                    UPDATE user_lessons SET best_score = GREATEST(best_score, :score), questions = :questions
                    WHERE user_id = :userId AND lesson_code = :code
                    """, params);
        }
        return inserted;
    }
}
