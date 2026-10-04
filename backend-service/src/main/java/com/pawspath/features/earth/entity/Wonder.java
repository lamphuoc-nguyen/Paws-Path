package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** A hidden natural or ancient wonder (seeded by V31). Read-only. */
@Entity
@Table(name = "wonders")
@Getter
@NoArgsConstructor
public class Wonder {

    @Id
    @Column(length = 40)
    private String code;

    /** NATURAL | ANCIENT */
    @Column(nullable = false, length = 20)
    private String kind;

    @Column(name = "name_en", nullable = false, length = 120)
    private String nameEn;

    @Column(name = "name_vi", nullable = false, length = 120)
    private String nameVi;

    @Column(nullable = false)
    private double latitude;

    @Column(nullable = false)
    private double longitude;

    /** Radar "on it" distance. */
    @Column(name = "radius_km", nullable = false)
    private int radiusKm;

    /** Camera zoom for the 3D reveal. */
    @Column(name = "reveal_zoom", nullable = false)
    private double revealZoom;

    @Column(name = "riddle_en", nullable = false, columnDefinition = "TEXT")
    private String riddleEn;

    @Column(name = "riddle_vi", nullable = false, columnDefinition = "TEXT")
    private String riddleVi;

    @Column(name = "fact_en", nullable = false, columnDefinition = "TEXT")
    private String factEn;

    @Column(name = "fact_vi", nullable = false, columnDefinition = "TEXT")
    private String factVi;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "image_page_url", columnDefinition = "TEXT")
    private String imagePageUrl;

    @Column(name = "image_license", length = 120)
    private String imageLicense;

    @Column(name = "image_artist", length = 255)
    private String imageArtist;
}
