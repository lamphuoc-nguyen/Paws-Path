package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CountryRepository extends JpaRepository<Country, UUID> {
    Optional<Country> findBySlug(String slug);
    List<Country> findByContinentId(UUID continentId);
}
