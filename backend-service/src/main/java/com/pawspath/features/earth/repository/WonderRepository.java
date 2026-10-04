package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Wonder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WonderRepository extends JpaRepository<Wonder, String> {

    /** Rows of [code, found_at] (found_at as returned by the driver: Timestamp/OffsetDateTime/Instant). */
    @Query(value = "SELECT code, found_at FROM user_wonder_finds WHERE user_id = :userId", nativeQuery = true)
    List<Object[]> findFinds(@Param("userId") UUID userId);

    @Query(value = "SELECT COUNT(*) FROM user_wonder_finds WHERE user_id = :userId", nativeQuery = true)
    long countFinds(@Param("userId") UUID userId);

    /** Returns 1 when newly found, 0 when the player had already found it (race-safe). */
    @Modifying
    @Query(value = """
            INSERT INTO user_wonder_finds (user_id, code) VALUES (:userId, :code)
            ON CONFLICT (user_id, code) DO NOTHING
            """, nativeQuery = true)
    int insertFind(@Param("userId") UUID userId, @Param("code") String code);
}
