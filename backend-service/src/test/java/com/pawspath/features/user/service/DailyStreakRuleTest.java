package com.pawspath.features.user.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

/** The forgiving-streak rule in {@link DailyRewardService#nextStreak}. */
class DailyStreakRuleTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 10, 2);

    @Test
    void firstClaimStartsAtOne() {
        assertThat(DailyRewardService.nextStreak(null, TODAY, 0, 2))
                .isEqualTo(new DailyRewardService.StreakStep(1, 0));
    }

    @Test
    void consecutiveDayContinuesWithoutUsingShields() {
        assertThat(DailyRewardService.nextStreak(TODAY.minusDays(1), TODAY, 5, 2))
                .isEqualTo(new DailyRewardService.StreakStep(6, 0));
    }

    @Test
    void oneMissedDayIsCoveredByOneShield() {
        assertThat(DailyRewardService.nextStreak(TODAY.minusDays(2), TODAY, 5, 1))
                .isEqualTo(new DailyRewardService.StreakStep(6, 1));
    }

    @Test
    void twoMissedDaysNeedTwoShields() {
        assertThat(DailyRewardService.nextStreak(TODAY.minusDays(3), TODAY, 5, 2))
                .isEqualTo(new DailyRewardService.StreakStep(6, 2));
        assertThat(DailyRewardService.nextStreak(TODAY.minusDays(3), TODAY, 5, 1))
                .isEqualTo(new DailyRewardService.StreakStep(1, 0));
    }

    @Test
    void missedDayWithoutShieldResetsAndKeepsShields() {
        assertThat(DailyRewardService.nextStreak(TODAY.minusDays(2), TODAY, 9, 0))
                .isEqualTo(new DailyRewardService.StreakStep(1, 0));
    }

    @Test
    void missedDaysCountsWholeSkippedDays() {
        assertThat(DailyRewardService.missedDays(TODAY.minusDays(1), TODAY)).isZero();
        assertThat(DailyRewardService.missedDays(TODAY.minusDays(4), TODAY)).isEqualTo(3);
    }
}
