package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Healthy play: a parent can set a daily play-time limit for a linked child. The game itself only
 * reminds (gently, every few minutes once it is reached); it never locks a child out.
 */
@Service
@RequiredArgsConstructor
public class PlayLimitService {

    /** Minutes a parent can choose from (null = no limit). */
    public static final Set<Integer> CHOICES = Set.of(30, 45, 60, 90, 120);
    /** A break reminder after this much play in a row, whatever the daily limit. */
    public static final int BREAK_EVERY_MINUTES = 30;

    /** {@code dailyMinutes} is null when there is no limit. */
    public record PlayLimit(Integer dailyMinutes, int breakEveryMinutes) {}

    private final NamedParameterJdbcTemplate jdbc;
    private final ParentStudentLinkRepository linkRepository;

    @Transactional(readOnly = true)
    public PlayLimit forPlayer(UUID userId) {
        List<Integer> rows = jdbc.queryForList(
                "SELECT daily_minutes FROM user_play_limits WHERE user_id = :userId",
                Map.of("userId", userId), Integer.class);
        return new PlayLimit(rows.isEmpty() ? null : rows.get(0), BREAK_EVERY_MINUTES);
    }

    @Transactional(readOnly = true)
    public PlayLimit forParent(UUID parentId, UUID childId) {
        requireLinked(parentId, childId);
        return forPlayer(childId);
    }

    /** Sets (or with null, removes) the child's daily limit. */
    @Transactional
    public PlayLimit set(UUID parentId, UUID childId, Integer dailyMinutes) {
        requireLinked(parentId, childId);
        if (dailyMinutes == null) {
            jdbc.update("DELETE FROM user_play_limits WHERE user_id = :userId", Map.of("userId", childId));
        } else {
            if (!CHOICES.contains(dailyMinutes)) throw AppException.badRequest("Choose 30, 45, 60, 90 or 120 minutes");
            jdbc.update("""
                    INSERT INTO user_play_limits (user_id, daily_minutes, set_by, updated_at)
                    VALUES (:userId, :minutes, :parentId, NOW())
                    ON CONFLICT (user_id) DO UPDATE SET
                        daily_minutes = EXCLUDED.daily_minutes, set_by = EXCLUDED.set_by, updated_at = NOW()
                    """, new MapSqlParameterSource().addValue("userId", childId)
                    .addValue("minutes", dailyMinutes).addValue("parentId", parentId));
        }
        return forPlayer(childId);
    }

    private void requireLinked(UUID parentId, UUID childId) {
        if (!linkRepository.existsByParentIdAndStudentIdAndStatus(parentId, childId, "ACTIVE")) {
            throw AppException.forbidden("You can only manage your own children");
        }
    }
}
