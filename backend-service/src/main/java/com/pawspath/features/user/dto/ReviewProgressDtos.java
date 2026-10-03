package com.pawspath.features.user.dto;

import java.time.Instant;
import java.util.UUID;

/** How well a student remembers what they explored, for their parents and teachers. */
public final class ReviewProgressDtos {

    private ReviewProgressDtos() {}

    /**
     * {@code placesLearned}: landmarks stamped + wonders found + provinces explored (Memory Trip's
     * places); {@code placesRemembered}: got 3 stars on them last time. {@code thingsLearned}:
     * landmarks + wonders + species and minerals found (Memory Quiz's items); {@code thingsMastered}:
     * at memory level 3 or more. {@code sessionsThisWeek}: trips and quizzes in the last 7 days.
     * {@code placesDue} / {@code thingsDue}: learned but not remembered in the last 7 days (missed,
     * never reviewed, or fading), i.e. what a review game would help with now.
     */
    public record Summary(UUID studentId, int placesLearned, int placesReviewed, int placesRemembered,
                          int thingsLearned, int thingsPractised, int thingsMastered,
                          int sessionsThisWeek, Instant lastPlayedAt, int placesDue, int thingsDue) {}
}
