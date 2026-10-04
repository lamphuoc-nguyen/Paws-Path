package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "user_daily_login")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDailyLogin {

    @Id
    @Column(name = "user_id", updatable = false, nullable = false)
    private UUID userId;

    @Column(name = "current_streak", nullable = false)
    private int currentStreak;

    @Column(name = "best_streak", nullable = false)
    private int bestStreak;

    @Column(name = "last_claim_date")
    private LocalDate lastClaimDate;

    @Column(name = "total_claims", nullable = false)
    private int totalClaims;

    /** Streak shields held (0..{@code DailyRewardService.MAX_SHIELDS}); each covers one missed day. */
    @Column(name = "shields", nullable = false)
    private int shields;

    @Column(name = "shields_used_total", nullable = false)
    private int shieldsUsedTotal;
}
