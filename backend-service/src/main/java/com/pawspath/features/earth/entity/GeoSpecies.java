package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_species", indexes = {
    @Index(name = "idx_geo_species_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoSpecies {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "species_id", nullable = false)
    private LuSpecies species;

    @Column(name = "regional_description", columnDefinition = "TEXT")
    private String regionalDescription;
}
