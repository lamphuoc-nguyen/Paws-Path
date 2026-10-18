package com.pawspath.features.analytics.repository;

import com.pawspath.features.analytics.dto.FeatureClickDtos.DailyPoint;
import com.pawspath.features.analytics.dto.FeatureClickDtos.FeatureStat;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Daily click rollup: one row per (day, feature, user). */
@Repository
@RequiredArgsConstructor
public class FeatureClickRepository {

    /** Upper bound of one user's clicks on one feature in a day, so a looping client can't skew the ranking. */
    public static final int MAX_DAILY_CLICKS = 5000;

    private final NamedParameterJdbcTemplate jdbc;

    /** Adds {@code counts} (feature → clicks) to today's row of each feature. */
    public void add(LocalDate day, UUID userId, String role, Map<String, Integer> counts) {
        MapSqlParameterSource[] batch = counts.entrySet().stream()
                .map(e -> new MapSqlParameterSource()
                        .addValue("day", day).addValue("feature", e.getKey()).addValue("userId", userId)
                        .addValue("role", role).addValue("n", e.getValue()).addValue("max", MAX_DAILY_CLICKS))
                .toArray(MapSqlParameterSource[]::new);
        jdbc.batchUpdate("""
                INSERT INTO feature_clicks_daily (day, feature, user_id, role, clicks)
                VALUES (:day, :feature, :userId, :role, LEAST(:n, :max))
                ON CONFLICT (day, feature, user_id)
                DO UPDATE SET clicks = LEAST(feature_clicks_daily.clicks + EXCLUDED.clicks, :max)
                """, batch);
    }

    /**
     * Each feature clicked in [from, to] or in the equally long period before it, most clicked first.
     * {@code role} null means every role.
     */
    public List<FeatureStat> features(LocalDate prevFrom, LocalDate from, LocalDate to, String role) {
        return jdbc.query("""
                SELECT feature,
                       COALESCE(SUM(clicks) FILTER (WHERE day >= :from), 0)                  AS clicks,
                       COUNT(DISTINCT user_id) FILTER (WHERE day >= :from)                   AS unique_users,
                       COALESCE(SUM(clicks) FILTER (WHERE day < :from), 0)                   AS previous_clicks
                FROM feature_clicks_daily
                WHERE day >= :prevFrom AND day <= :to AND (CAST(:role AS VARCHAR) IS NULL OR role = :role)
                GROUP BY feature
                ORDER BY clicks DESC, feature
                """, range(prevFrom, from, to, role), (rs, i) -> new FeatureStat(
                rs.getString("feature"), rs.getLong("clicks"), rs.getLong("unique_users"), rs.getLong("previous_clicks")));
    }

    /** People who clicked anything in [from, to]. */
    public long activeUsers(LocalDate from, LocalDate to, String role) {
        Long n = jdbc.queryForObject("""
                SELECT COUNT(DISTINCT user_id) FROM feature_clicks_daily
                WHERE day >= :from AND day <= :to AND (CAST(:role AS VARCHAR) IS NULL OR role = :role)
                """, range(from, from, to, role), Long.class);
        return n == null ? 0 : n;
    }

    /** Clicks per day in [from, to], days without clicks included as 0. {@code feature} null means all features. */
    public List<DailyPoint> daily(LocalDate from, LocalDate to, String role, String feature) {
        return jdbc.query("""
                SELECT d::date AS day, COALESCE(SUM(f.clicks), 0) AS clicks
                FROM generate_series(CAST(:from AS DATE), CAST(:to AS DATE), INTERVAL '1 day') d
                LEFT JOIN feature_clicks_daily f
                       ON f.day = d::date
                      AND (CAST(:role AS VARCHAR) IS NULL OR f.role = :role)
                      AND (CAST(:feature AS VARCHAR) IS NULL OR f.feature = :feature)
                GROUP BY d
                ORDER BY d
                """, range(from, from, to, role).addValue("feature", feature),
                (rs, i) -> new DailyPoint(rs.getDate("day").toLocalDate(), rs.getLong("clicks")));
    }

    private static MapSqlParameterSource range(LocalDate prevFrom, LocalDate from, LocalDate to, String role) {
        return new MapSqlParameterSource()
                .addValue("prevFrom", prevFrom).addValue("from", from).addValue("to", to).addValue("role", role);
    }
}
