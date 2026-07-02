package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuClimate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuClimateRepository extends JpaRepository<LuClimate, UUID> {
    java.util.List<LuClimate> findByNameIn(java.util.List<String> names);
}
