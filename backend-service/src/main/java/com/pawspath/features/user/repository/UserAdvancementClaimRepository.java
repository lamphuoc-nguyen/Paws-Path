package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserAdvancementClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserAdvancementClaimRepository extends JpaRepository<UserAdvancementClaim, UUID> {

    @Query("SELECT c.code FROM UserAdvancementClaim c WHERE c.userId = :userId")
    List<String> findCodesByUserId(@Param("userId") UUID userId);

    /** Returns 1 when newly claimed, 0 when already claimed (race-safe). */
    @Modifying
    @Query(value = """
            INSERT INTO user_advancement_claims (user_id, code)
            VALUES (:userId, :code)
            ON CONFLICT (user_id, code) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("userId") UUID userId, @Param("code") String code);
}
