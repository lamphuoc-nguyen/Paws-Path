package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** A claimed mastery tier reward (bronze=1, silver=2, gold=3). Written via native insert. */
@Entity
@Table(name = "user_mastery_claims", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_mastery_claims", columnNames = {"user_id", "track", "tier"})
})
@Getter
@NoArgsConstructor
public class UserMasteryClaim {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "track", nullable = false, length = 30, updatable = false)
    private String track;

    @Column(name = "tier", nullable = false, updatable = false)
    private short tier;

    @Column(name = "claimed_at", nullable = false, updatable = false)
    private Instant claimedAt;
}
