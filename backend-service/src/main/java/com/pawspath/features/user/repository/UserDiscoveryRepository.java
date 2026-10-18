package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserDiscovery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
@Repository
public interface UserDiscoveryRepository extends JpaRepository<UserDiscovery, UUID> {
    boolean existsByUserIdAndProvinceIdAndInteractableId(UUID userId, String provinceId, String interactableId);

    @Query("SELECT u.provinceId, COUNT(u) FROM UserDiscovery u WHERE u.user.id = :userId GROUP BY u.provinceId")
    List<Object[]> countDiscoveriesPerProvinceForUser(@Param("userId") UUID userId);

    @Query("SELECT COUNT(u) FROM UserDiscovery u WHERE u.user.id = :userId AND u.discoveredAt >= :from AND u.discoveredAt < :to")
    long countDiscoveriesBetween(@Param("userId") UUID userId,
                                 @Param("from") java.time.LocalDateTime from,
                                 @Param("to") java.time.LocalDateTime to);

    @Query("SELECT COUNT(u) FROM UserDiscovery u WHERE u.user.id = :userId")
    long countAllForUser(@Param("userId") UUID userId);

    @Query("SELECT COUNT(DISTINCT u.provinceId) FROM UserDiscovery u WHERE u.user.id = :userId")
    long countDistinctProvincesForUser(@Param("userId") UUID userId);

    @Query(value = """
            SELECT COUNT(DISTINCT p.id) FROM user_discoveries d
            JOIN provinces p ON p.slug = d.province_id
            JOIN countries c ON c.id = p.country_id
            WHERE d.user_id = :userId AND c.slug = :country
            """, nativeQuery = true)
    long countDistinctProvincesInCountryForUser(@Param("userId") UUID userId, @Param("country") String countrySlug);

    @Query(value = """
            SELECT COUNT(DISTINCT p.country_id) FROM user_discoveries d
            JOIN provinces p ON p.slug = d.province_id
            WHERE d.user_id = :userId
            """, nativeQuery = true)
    long countDistinctCountriesForUser(@Param("userId") UUID userId);

    @Query(value = """
            SELECT COUNT(DISTINCT p.country_id) FROM user_discoveries d
            JOIN provinces p ON p.slug = d.province_id
            JOIN countries c ON c.id = p.country_id
            JOIN continents ct ON ct.id = c.continent_id
            WHERE d.user_id = :userId AND ct.code = :continent
            """, nativeQuery = true)
    long countDistinctCountriesInContinentForUser(@Param("userId") UUID userId, @Param("continent") String continentCode);

    @Query("SELECT COUNT(DISTINCT u.provinceId) FROM UserDiscovery u WHERE u.user.id = :userId AND u.discoveredAt >= :from AND u.discoveredAt < :to")
    long countDistinctProvincesBetween(@Param("userId") UUID userId,
                                       @Param("from") java.time.LocalDateTime from,
                                       @Param("to") java.time.LocalDateTime to);
}
