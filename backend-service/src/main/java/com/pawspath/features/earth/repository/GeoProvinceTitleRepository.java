package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoProvinceTitle;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoProvinceTitleRepository extends JpaRepository<GeoProvinceTitle, UUID> {
    List<GeoProvinceTitle> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
}
