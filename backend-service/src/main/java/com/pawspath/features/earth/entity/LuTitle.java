package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_titles")
@Getter
@Setter
public class LuTitle {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(length = 10)
    private String icon;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "name_vi")
    private String nameVi;
}
