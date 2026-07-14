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
}
