package com.pawspath.features.subscription.repository;

import com.pawspath.features.subscription.entity.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PlanRepository extends JpaRepository<Plan, UUID> {
    List<Plan> findByTargetAudienceAndIsActiveTrue(String targetAudience);
    Optional<Plan> findByCode(String code);
}
