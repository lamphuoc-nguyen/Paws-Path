package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

/** One iconic landmark per country (seeded by V26 from Wikidata/Wikipedia/Commons). Read-only. */
@Entity
@Table(name = "landmarks")
@Getter
@NoArgsConstructor
public class Landmark {

    @Id
    private UUID id;

    @Column(name = "country_iso2", nullable = false, length = 2)
    @JdbcTypeCode(SqlTypes.CHAR) // CHAR(2) column; validation compares JDBC type codes
    private String countryIso2;

    @Column(name = "country_name_en", nullable = false)
    private String countryNameEn;

    @Column(name = "country_name_vi")
    private String countryNameVi;

    @Column(name = "wikidata_id", nullable = false)
    private String wikidataId;

    @Column(name = "name_en", nullable = false)
    private String nameEn;

    @Column(name = "name_vi")
    private String nameVi;

    @Column(name = "category_en")
    private String categoryEn;

    @Column(name = "category_vi")
    private String categoryVi;

    @Column(nullable = false)
    private double latitude;

    @Column(nullable = false)
    private double longitude;

    @Column(name = "description_en", columnDefinition = "TEXT")
    private String descriptionEn;

    @Column(name = "description_vi", columnDefinition = "TEXT")
    private String descriptionVi;

    @Column(name = "wikipedia_en", columnDefinition = "TEXT")
    private String wikipediaEn;

    @Column(name = "wikipedia_vi", columnDefinition = "TEXT")
    private String wikipediaVi;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "image_page_url", columnDefinition = "TEXT")
    private String imagePageUrl;

    @Column(name = "image_license")
    private String imageLicense;

    @Column(name = "image_artist")
    private String imageArtist;
}
