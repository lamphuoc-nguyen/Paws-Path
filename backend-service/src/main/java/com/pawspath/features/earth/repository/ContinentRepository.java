package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Continent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContinentRepository extends JpaRepository<Continent, UUID> {
    Optional<Continent> findBySlug(String slug);
}
