package com.pawspath.features.user.dto;

import com.pawspath.features.earth.entity.Wonder;

import java.time.Instant;
import java.util.List;

/** Hidden wonders with the player's finds. */
public final class WonderDtos {

    private WonderDtos() {}

    /** {@code foundAt} is null until the player discovers it. */
    public record Item(String code, String kind, String nameEn, String nameVi, double latitude, double longitude,
                       int radiusKm, double revealZoom, String riddleEn, String riddleVi, String factEn, String factVi,
                       String imageUrl, String imagePageUrl, String imageLicense, String imageArtist, Instant foundAt) {

        public static Item of(Wonder w, Instant foundAt) {
            return new Item(w.getCode(), w.getKind(), w.getNameEn(), w.getNameVi(), w.getLatitude(), w.getLongitude(),
                    w.getRadiusKm(), w.getRevealZoom(), w.getRiddleEn(), w.getRiddleVi(), w.getFactEn(), w.getFactVi(),
                    w.getImageUrl(), w.getImagePageUrl(), w.getImageLicense(), w.getImageArtist(), foundAt);
        }
    }

    public record DiscoverResult(boolean newFind, int xpAwarded, Item wonder, long foundCount, ProgressResponseDTO progress) {}

    public record Wonders(List<Item> wonders) {}
}
