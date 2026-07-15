package com.pawspath.features.subscription.repository;

import com.pawspath.features.subscription.entity.Subscription;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {
    
    @EntityGraph(attributePaths = "plan")
    Optional<Subscription> findByOwnerIdAndOwnerTypeAndStatus(UUID ownerId, String ownerType, String status);
}
