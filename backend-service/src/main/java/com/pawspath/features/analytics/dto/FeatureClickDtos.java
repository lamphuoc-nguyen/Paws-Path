package com.pawspath.features.analytics.dto;

import java.time.LocalDate;
import java.util.List;

/** Requests and responses of the feature click analytics. */
public final class FeatureClickDtos {

    private FeatureClickDtos() {}

    /** One feature and how often it was clicked since the client's last flush. */
    public record ClickCount(String feature, int count) {}

    /** A batch of click counts sent by the browser. */
    public record ClickBatchRequest(List<ClickCount> clicks) {}

    /** One feature over the chosen period, with the period before it for the trend. */
    public record FeatureStat(String feature, long clicks, long uniqueUsers, long previousClicks) {}

    public record DailyPoint(LocalDate day, long clicks) {}

    /** Everything the admin page shows for a period. */
    public record FeatureUsageReport(
            LocalDate from,
            LocalDate to,
            String role,
            long totalClicks,
            long previousTotalClicks,
            long activeUsers,
            List<FeatureStat> features,
            List<DailyPoint> daily) {}
}
