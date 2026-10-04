package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_daily_quests", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_daily_quests", columnNames = {"user_id", "quest_date", "quest_code"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDailyQuest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "quest_date", nullable = false)
    private LocalDate questDate;

    @Column(name = "quest_code", nullable = false, length = 40)
    private String questCode;

    @Column(nullable = false)
    private int target;

    @Column(name = "reward_xp", nullable = false)
    private int rewardXp;

    @Column(nullable = false)
    private boolean claimed;

    @Column(name = "claimed_at")
    private LocalDateTime claimedAt;
}
