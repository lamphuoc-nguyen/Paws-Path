package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserMasteryClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserMasteryClaimRepository extends JpaRepository<UserMasteryClaim, UUID> {

    List<UserMasteryClaim> findByUserId(UUID userId);

    long countByUserId(UUID userId);

    /** Returns 1 when the tier was newly claimed, 0 when it was already claimed (race-safe). */
    @Modifying
    @Query(value = """
            INSERT INTO user_mastery_claims (user_id, track, tier)
            VALUES (:userId, :track, :tier)
            ON CONFLICT (user_id, track, tier) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("userId") UUID userId, @Param("track") String track, @Param("tier") short tier);
}
