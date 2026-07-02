package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoSpecies;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoSpeciesRepository extends JpaRepository<GeoSpecies, UUID> {
    List<GeoSpecies> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
}
