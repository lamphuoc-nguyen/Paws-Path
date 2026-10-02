package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserCoinLedger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserCoinLedgerRepository extends JpaRepository<UserCoinLedger, UUID> {

    /** Returns 1 when recorded, 0 when this (reason, ref) was already recorded for the player. */
    @Modifying
    @Query(value = """
            INSERT INTO user_coin_ledger (user_id, amount, reason, ref)
            VALUES (:userId, :amount, :reason, :ref)
            ON CONFLICT (user_id, reason, ref) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("userId") UUID userId, @Param("amount") int amount,
                       @Param("reason") String reason, @Param("ref") String ref);

    List<UserCoinLedger> findTop20ByUserIdOrderByCreatedAtDesc(UUID userId);
}
