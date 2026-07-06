package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import org.locationtech.jts.geom.MultiPolygon;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "continents")
@Getter
@Setter
public class Continent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;

    @Column(name = "geom")
    private MultiPolygon geom;
}
