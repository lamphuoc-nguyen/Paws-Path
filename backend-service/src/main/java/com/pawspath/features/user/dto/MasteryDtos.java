package com.pawspath.features.user.dto;

import java.util.List;

/** Mastery tracks: long-term goals with bronze/silver/gold tiers and one-time XP rewards. */
public final class MasteryDtos {

    private MasteryDtos() {}

    /** tier: 1 = bronze, 2 = silver, 3 = gold. */
    public record Tier(int tier, int target, int rewardXp, boolean reached, boolean claimed) {}

    /** {@code value} is the player's current count for the track's metric. */
    public record Track(String code, int value, List<Tier> tiers) {}

    public record State(List<Track> tracks, ProgressResponseDTO progress) {}

    public record ClaimResult(String track, int tier, int xpAwarded, State state) {}
}
