package com.pawspath.features.user.dto;

import java.time.Instant;
import java.util.List;

/** Sticker album payloads. */
public final class StickerDtos {

    private StickerDtos() {
    }

    /**
     * One album slot: something the player learned. {@code earnedAt} is null until they master it
     * in Memory Quiz ({@code level} is its memory level now, 0-5).
     */
    public record Sticker(String kind, String ref, String nameEn, String nameVi, String imageUrl, int level,
                          Instant earnedAt) {
    }

    /**
     * An album page: landmarks by continent (ASIA, EUROPE, AFRICA, NORTH_AMERICA, SOUTH_AMERICA,
     * OCEANIA, ANTARCTICA), then WONDERS and NATURE (plants, animals, minerals).
     */
    public record Page(String id, List<Sticker> stickers, int earned) {
    }

    /**
     * The Paws companion grows with the album: {@code stage} 0-4, and the next stage comes at
     * {@code nextAt} stickers (null at the last stage).
     */
    public record Companion(int stage, int stickers, Integer nextAt) {
    }

    /** {@code masteredLevel}: the memory level that earns a sticker. */
    public record Album(List<Page> pages, int earned, int total, int masteredLevel, Companion companion) {
    }
}
