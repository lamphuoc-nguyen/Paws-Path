package com.pawspath.features.school.common.repository;

import com.pawspath.features.school.common.entity.School;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SchoolRepository extends JpaRepository<School, UUID> {
    Optional<School> findByOwnerId(UUID ownerId);
    boolean existsByIdAndOwnerId(UUID schoolId, UUID ownerId);
}

