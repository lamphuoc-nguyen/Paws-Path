package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoMineral;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoMineralRepository extends JpaRepository<GeoMineral, UUID> {
    List<GeoMineral> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoMineral g WHERE g.mineral.id IN :mineralIds")
    List<GeoTargetDto> findTargetsByMineralIds(@Param("mineralIds") List<UUID> mineralIds);
}
