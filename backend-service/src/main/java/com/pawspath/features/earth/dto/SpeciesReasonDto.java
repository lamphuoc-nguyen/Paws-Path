package com.pawspath.features.earth.dto;

/**
 * Why a species does well in a province (the same data as the Memory Quiz "why" questions):
 * the short geographic reason and the sentence explaining it, in English and Vietnamese.
 */
public record SpeciesReasonDto(String speciesId, String reasonEn, String reasonVi, String factEn, String factVi) {}
