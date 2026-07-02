package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_climates")
@Getter
@Setter
public class LuClimate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(name = "color_code", length = 20)
    private String colorCode;

    @Column(columnDefinition = "TEXT")
    private String description;
}
