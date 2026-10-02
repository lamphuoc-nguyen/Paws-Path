package com.pawspath.features.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** Paw Coins balance. Changed only via native updates in UserWalletRepository (never below 0). */
@Entity
@Table(name = "user_wallets")
@Getter
@NoArgsConstructor
public class UserWallet {

    @Id
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "balance", nullable = false)
    private int balance;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
