package com.pawspath.features.user.dto;

import java.time.Instant;
import java.util.List;

/** Paw Coins shop payloads. */
public final class ShopDtos {

    private ShopDtos() {
    }

    /** {@code owned} is the quantity held (for STREAK_SHIELD: shields held now, capped at maxOwned). */
    public record Item(String code, String kind, int price, int owned, int maxOwned, boolean equipped) {
    }

    /** A geology badge: earned by learning (value/target), never sold. */
    public record Badge(String code, int value, int target, boolean unlocked, boolean equipped) {
    }

    public record LedgerEntry(int amount, String reason, Instant at) {
    }

    public record State(int balance, List<Item> items, List<Badge> geologyBadges,
                        String equippedFrame, String equippedBackground, String equippedBadge,
                        String equippedHat, String equippedPet, List<LedgerEntry> history) {
    }

    /** slot: FRAME, BACKGROUND, BADGE, HAT or PET; code null takes the item off. */
    public record EquipRequest(String slot, String code) {
    }
}
