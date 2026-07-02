package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoClimate;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoClimateRepository extends JpaRepository<GeoClimate, UUID> {
    List<GeoClimate> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoClimate g WHERE g.climate.id IN :climateIds")
    List<GeoTargetDto> findTargetsByClimateIds(@Param("climateIds") List<UUID> climateIds);
}
