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

    public record LedgerEntry(int amount, String reason, Instant at) {
    }

    public record State(int balance, List<Item> items, String equippedFrame, List<LedgerEntry> history) {
    }

    public record EquipRequest(String code) {
    }
}
