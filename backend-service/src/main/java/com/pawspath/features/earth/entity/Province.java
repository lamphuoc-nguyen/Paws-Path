package com.pawspath.features.earth.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.locationtech.jts.geom.MultiPolygon;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

@Entity
@Table(name = "provinces")
@Getter
@Setter
public class Province {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;

    @Column(nullable = false, unique = true, length = 50)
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

    @Column(name = "population")
    private Long population;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "fun_facts", columnDefinition = "TEXT[]")
    private String[] funFacts;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "former_provinces", columnDefinition = "TEXT[]")
    private String[] formerProvinces;

    @Column(name = "description_vi", columnDefinition = "TEXT")
    private String descriptionVi;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "fun_facts_vi", columnDefinition = "TEXT[]")
    private String[] funFactsVi;
}
