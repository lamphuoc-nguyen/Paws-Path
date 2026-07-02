package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoStatistic;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoStatisticRepository extends JpaRepository<GeoStatistic, UUID> {
    List<GeoStatistic> findByTargetTypeAndTargetIdOrderByYearAsc(TargetType targetType, UUID targetId);
    List<GeoStatistic> findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(TargetType targetType, UUID targetId, int startYear, int endYear);
}
