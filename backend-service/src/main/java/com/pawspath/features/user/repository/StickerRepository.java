package com.pawspath.features.user.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** The sticker album: stickers earned for things mastered in Memory Quiz. */
@Repository
@RequiredArgsConstructor
public class StickerRepository {

    /** A sticker, as "KIND:ref" (the same key the quiz uses). */
    public record Earned(String kind, String ref) {
        public String key() {
            return kind + ":" + ref;
        }
    }

    private final NamedParameterJdbcTemplate jdbc;

    /**
     * Gives a sticker for every quiz item at memory level {@code minLevel} or more that has none yet,
     * and returns just the new ones.
     */
    public List<Earned> collect(UUID userId, int minLevel) {
        return jdbc.query("""
                INSERT INTO user_stickers (user_id, kind, ref)
                SELECT user_id, kind, ref FROM user_quiz_cards WHERE user_id = :userId AND box >= :minLevel
                ON CONFLICT DO NOTHING
                RETURNING kind, ref
                """, Map.of("userId", userId, "minLevel", minLevel),
                (rs, i) -> new Earned(rs.getString("kind"), rs.getString("ref")));
    }

    /** When each sticker was earned, keyed "KIND:ref". */
    public Map<String, Instant> earned(UUID userId) {
        Map<String, Instant> out = new HashMap<>();
        jdbc.query("SELECT kind, ref, earned_at FROM user_stickers WHERE user_id = :userId", Map.of("userId", userId),
                rs -> {
                    out.put(rs.getString("kind") + ":" + rs.getString("ref"), rs.getTimestamp("earned_at").toInstant());
                });
        return out;
    }
}
