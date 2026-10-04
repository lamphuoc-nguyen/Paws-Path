package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** One Paw Coins movement (+ earned, - spent). Written via native insert. */
@Entity
@Table(name = "user_coin_ledger", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_coin_ledger", columnNames = {"user_id", "reason", "ref"})
})
@Getter
@NoArgsConstructor
public class UserCoinLedger {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "amount", nullable = false, updatable = false)
    private int amount;

    @Column(name = "reason", nullable = false, length = 30, updatable = false)
    private String reason;

    @Column(name = "ref", nullable = false, length = 120, updatable = false)
    private String ref;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
