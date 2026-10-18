import apiClient from "./apiClient";
import type { UserRole } from "../types/auth";

/** One feature over the chosen period, with the period before it for the trend. */
export interface FeatureStat {
    feature: string;
    clicks: number;
    uniqueUsers: number;
    previousClicks: number;
}

export interface DailyPoint {
    day: string;
    clicks: number;
}

export interface FeatureUsageReport {
    from: string;
    to: string;
    role: UserRole | null;
    totalClicks: number;
    previousTotalClicks: number;
    activeUsers: number;
    features: FeatureStat[];
    daily: DailyPoint[];
}

/** Click counts of every tracked feature over the last `days` days (admin only). */
export async function fetchFeatureUsage(days: number, role?: UserRole | null, feature?: string | null): Promise<FeatureUsageReport> {
    const res = await apiClient.get("/admin/analytics/features", {
        params: { days, role: role || undefined, feature: feature || undefined },
    });
    return res.data?.data ?? res.data;
}
