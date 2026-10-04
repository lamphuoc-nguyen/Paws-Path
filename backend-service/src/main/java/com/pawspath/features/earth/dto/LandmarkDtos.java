package com.pawspath.features.earth.dto;

import com.pawspath.features.earth.entity.Landmark;

import java.util.UUID;

/** Landmark payloads: a light list for map markers and a full detail for the info card. */
public final class LandmarkDtos {

    private LandmarkDtos() {}

    public record Summary(
            UUID id,
            String countryIso2,
            String countryNameEn,
            String countryNameVi,
            String nameEn,
            String nameVi,
            double latitude,
            double longitude
    ) {
        public static Summary of(Landmark l) {
            return new Summary(l.getId(), l.getCountryIso2(), l.getCountryNameEn(), l.getCountryNameVi(),
                    l.getNameEn(), l.getNameVi(), l.getLatitude(), l.getLongitude());
        }
    }

    public record Detail(
            UUID id,
            String countryIso2,
            String countryNameEn,
            String countryNameVi,
            String wikidataId,
            String nameEn,
            String nameVi,
            String categoryEn,
            String categoryVi,
            double latitude,
            double longitude,
            String descriptionEn,
            String descriptionVi,
            String wikipediaEn,
            String wikipediaVi,
            String imageUrl,
            String imagePageUrl,
            String imageLicense,
            String imageArtist
    ) {
        public static Detail of(Landmark l) {
            return new Detail(l.getId(), l.getCountryIso2(), l.getCountryNameEn(), l.getCountryNameVi(), l.getWikidataId(),
                    l.getNameEn(), l.getNameVi(), l.getCategoryEn(), l.getCategoryVi(), l.getLatitude(), l.getLongitude(),
                    l.getDescriptionEn(), l.getDescriptionVi(), l.getWikipediaEn(), l.getWikipediaVi(),
                    l.getImageUrl(), l.getImagePageUrl(), l.getImageLicense(), l.getImageArtist());
        }
    }
}
