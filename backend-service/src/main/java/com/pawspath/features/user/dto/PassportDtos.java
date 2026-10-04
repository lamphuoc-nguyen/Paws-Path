package com.pawspath.features.user.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Passport stamps (landmarks visited on the globe). */
public final class PassportDtos {

    private PassportDtos() {}

    public record Stamp(UUID landmarkId, String countryIso2, Instant stampedAt) {}

    /** All of the player's stamps; {@code totalLandmarks} is the size of the collection. */
    public record Passport(long totalLandmarks, List<Stamp> stamps) {}

    /**
     * Result of visiting a landmark. {@code newStamp} is false when it was already stamped
     * (then {@code xpAwarded} is 0 and {@code stampedAt} is the original visit).
     */
    public record StampResult(boolean newStamp, int xpAwarded, Stamp stamp, long stampCount,
                              ProgressResponseDTO progress) {}
}
