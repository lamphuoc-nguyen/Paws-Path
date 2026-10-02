package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserWallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface UserWalletRepository extends JpaRepository<UserWallet, UUID> {

    /** Returns 1 when the wallet was just created, 0 when it already existed. */
    @Modifying
    @Query(value = """
            INSERT INTO user_wallets (user_id, balance) VALUES (:userId, 0)
            ON CONFLICT (user_id) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("userId") UUID userId);

    /**
     * Adds {@code delta} (negative to spend). Returns 0 instead of going below zero, so a spend
     * either fully succeeds or changes nothing (race-safe).
     */
    @Modifying
    @Query(value = """
            UPDATE user_wallets SET balance = balance + :delta, updated_at = NOW()
            WHERE user_id = :userId AND balance + :delta >= 0
            """, nativeQuery = true)
    int addBalance(@Param("userId") UUID userId, @Param("delta") int delta);

    @Query(value = "SELECT balance FROM user_wallets WHERE user_id = :userId", nativeQuery = true)
    Integer findBalance(@Param("userId") UUID userId);
}
