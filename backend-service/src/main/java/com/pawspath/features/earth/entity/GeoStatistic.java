package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_statistics", indexes = {
    @Index(name = "idx_geo_statistics_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoStatistic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Column(name = "year", nullable = false)
    private Integer year;

    @Column(name = "population")
    private Long population;

    @Column(name = "gdp")
    private Double gdp;

    @Column(name = "forest_area")
    private Double forestArea;
}
