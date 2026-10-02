package com.pawspath.features.user.dto;

import java.time.LocalDate;
import java.util.List;

/** Snapshot of a user's daily login and daily quests for "today" (Asia/Ho_Chi_Minh). */
public record DailyStateDTO(
        LocalDate today,
        /** Seconds until the daily reset (local midnight). */
        long secondsUntilReset,
        Login login,
        List<Quest> quests,
        Bonus bonus,
        ProgressResponseDTO progress
) {
    public record Login(
            int streak,
            int bestStreak,
            boolean claimedToday,
            boolean canClaim,
            /** XP the user gets for claiming now (0 once claimed today). */
            int todayRewardXp,
            List<Day> week,
            /** Streak shields held; each covers one missed day. */
            int shields,
            int maxShields,
            /** Missed days that shields will cover on the next claim (0 when nothing was missed). */
            int missedDaysCovered,
            /** Shields consumed by the claim that produced this state (0 otherwise). */
            int shieldsUsed
    ) {}

    /** status: CLAIMED | TODAY | UPCOMING */
    public record Day(int day, int rewardXp, String status) {}

    public record Quest(
            String code,
            int target,
            int progress,
            int rewardXp,
            boolean completed,
            boolean claimed
    ) {}

    /** {@code grantsShield}: claiming also adds a streak shield (false when already at the cap). */
    public record Bonus(int rewardXp, boolean claimable, boolean claimed, boolean grantsShield) {}
}
