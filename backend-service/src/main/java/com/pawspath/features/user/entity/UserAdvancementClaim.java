package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** A claimed advancement reward. Written via native insert. */
@Entity
@Table(name = "user_advancement_claims", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_advancement_claims", columnNames = {"user_id", "code"})
})
@Getter
@NoArgsConstructor
public class UserAdvancementClaim {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "code", nullable = false, length = 40, updatable = false)
    private String code;

    @Column(name = "claimed_at", nullable = false, updatable = false)
    private Instant claimedAt;
}
