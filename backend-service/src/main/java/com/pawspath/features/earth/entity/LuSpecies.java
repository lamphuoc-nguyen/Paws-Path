package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_species")
@Getter
@Setter
public class LuSpecies {

    public enum SpeciesType {
        FLORA, FAUNA, MINERAL
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private SpeciesType type;

    @Column(name = "icon_url", length = 500)
    private String iconUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    /** Vietnamese name/description (null when not translated: show the English). */
    @Column(name = "name_vi")
    private String nameVi;

    @Column(name = "description_vi", columnDefinition = "TEXT")
    private String descriptionVi;

    /** How it got here: where it is native, or how people brought it (V48). */
    @Column(columnDefinition = "TEXT")
    private String origin;

    @Column(name = "origin_vi", columnDefinition = "TEXT")
    private String originVi;

    /** What it is good for: uses, benefits, its role in nature. */
    @Column(columnDefinition = "TEXT")
    private String uses;

    @Column(name = "uses_vi", columnDefinition = "TEXT")
    private String usesVi;

    /** What it is worth: trade, jobs, tourism, protection. */
    @Column(columnDefinition = "TEXT")
    private String economy;

    @Column(name = "economy_vi", columnDefinition = "TEXT")
    private String economyVi;
}
