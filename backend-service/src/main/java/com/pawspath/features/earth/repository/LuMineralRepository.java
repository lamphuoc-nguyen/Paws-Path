package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuMineral;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuMineralRepository extends JpaRepository<LuMineral, UUID> {
    java.util.List<LuMineral> findByNameIn(java.util.List<String> names);
}
