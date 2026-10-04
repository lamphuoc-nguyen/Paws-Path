package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserLandmarkStamp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserLandmarkStampRepository extends JpaRepository<UserLandmarkStamp, UUID> {

    /** A stamp joined with its landmark's country (for the fog of war). */
    interface StampView {
        UUID getLandmarkId();
        String getCountryIso2();
        Instant getStampedAt();
    }

    @Query("""
            SELECT s.landmarkId AS landmarkId, l.countryIso2 AS countryIso2, s.stampedAt AS stampedAt
            FROM UserLandmarkStamp s, Landmark l
            WHERE l.id = s.landmarkId AND s.userId = :userId
            ORDER BY s.stampedAt
            """)
    List<StampView> findStamps(@Param("userId") UUID userId);

    Optional<UserLandmarkStamp> findByUserIdAndLandmarkId(UUID userId, UUID landmarkId);

    long countByUserId(UUID userId);

    /** Returns 1 when the stamp is new, 0 when the player already had it (race-safe). */
    @Modifying
    @Query(value = """
            INSERT INTO user_landmark_stamps (user_id, landmark_id)
            VALUES (:userId, :landmarkId)
            ON CONFLICT (user_id, landmark_id) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("userId") UUID userId, @Param("landmarkId") UUID landmarkId);
}
