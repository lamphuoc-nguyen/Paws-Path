package com.pawspath.features.analytics.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.analytics.dto.FeatureClickDtos.ClickCount;
import com.pawspath.features.analytics.dto.FeatureClickDtos.FeatureStat;
import com.pawspath.features.analytics.dto.FeatureClickDtos.FeatureUsageReport;
import com.pawspath.features.analytics.repository.FeatureClickRepository;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.user.service.DailyRewardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

/** Records which features people click, and reports it to admins. */
@Service
@RequiredArgsConstructor
public class FeatureClickService {

    /** Lowercase dotted keys such as {@code lobby.nav.learn}; anything else is dropped. */
    private static final Pattern FEATURE_KEY = Pattern.compile("^[a-z0-9_-]+(\\.[a-z0-9_-]+){0,4}$");
    private static final int MAX_KEY_LENGTH = 64;
    private static final int MAX_FEATURES_PER_BATCH = 50;
    /** One flush covers at most a few seconds of clicking. */
    private static final int MAX_CLICKS_PER_ITEM = 200;
    private static final int MAX_DAYS = 365;

    private final FeatureClickRepository repository;

    public void record(UUID userId, User.Role role, List<ClickCount> clicks) {
        if (clicks == null || clicks.isEmpty()) return;
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (ClickCount c : clicks) {
            if (c == null || c.feature() == null || c.count() <= 0) continue;
            String key = c.feature().trim();
            if (key.length() > MAX_KEY_LENGTH || !FEATURE_KEY.matcher(key).matches()) continue;
            counts.merge(key, Math.min(c.count(), MAX_CLICKS_PER_ITEM), (a, b) -> Math.min(a + b, MAX_CLICKS_PER_ITEM));
            if (counts.size() >= MAX_FEATURES_PER_BATCH) break;
        }
        if (counts.isEmpty()) return;
        repository.add(LocalDate.now(DailyRewardService.ZONE), userId, role.name(), counts);
    }

    /**
     * Usage of every feature over the last {@code days} days (today included), compared with the
     * {@code days} days before. {@code feature} narrows only the daily chart.
     */
    public FeatureUsageReport report(int days, String role, String feature) {
        if (days < 1 || days > MAX_DAYS) throw AppException.badRequest("days must be between 1 and " + MAX_DAYS);
        String roleFilter = role == null || role.isBlank() ? null : parseRole(role);
        String featureFilter = feature == null || feature.isBlank() ? null : feature.trim();

        LocalDate to = LocalDate.now(DailyRewardService.ZONE);
        LocalDate from = to.minusDays(days - 1L);
        LocalDate prevFrom = from.minusDays(days);

        List<FeatureStat> features = repository.features(prevFrom, from, to, roleFilter);
        long total = features.stream().mapToLong(FeatureStat::clicks).sum();
        long previousTotal = features.stream().mapToLong(FeatureStat::previousClicks).sum();
        return new FeatureUsageReport(from, to, roleFilter, total, previousTotal,
                repository.activeUsers(from, to, roleFilter),
                features.stream().filter(f -> f.clicks() > 0 || f.previousClicks() > 0).toList(),
                repository.daily(from, to, roleFilter, featureFilter));
    }

    private static String parseRole(String role) {
        try {
            return User.Role.valueOf(role.trim().toUpperCase()).name();
        } catch (IllegalArgumentException e) {
            throw AppException.badRequest("Unknown role: " + role);
        }
    }
}
