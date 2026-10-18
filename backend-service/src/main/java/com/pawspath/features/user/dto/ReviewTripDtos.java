package com.pawspath.features.user.dto;

import java.util.List;

/** Memory Trip: a "where was it?" review of places the player has already found. */
public final class ReviewTripDtos {

    private ReviewTripDtos() {}

    /**
     * A place to find on the map. The answer is not included: the guess endpoint reveals it.
     * {@code scope} is WORLD (landmarks, wonders), VIETNAM (its provinces) or COUNTRY (provinces of the
     * other countries, whose {@code country} slug says which outlines to load) and picks the starting map.
     * The hint centre is near the place but not on it. {@code lastStars} is null for a place never reviewed.
     * {@code choices} (easy mode only, else empty): three pins in random order, the place and two
     * decoys far enough away that only one of them is right.
     */
    public record Card(String kind, String ref, String scope, String nameEn, String nameVi,
                       String clueEn, String clueVi, String imageUrl, String imagePageUrl,
                       String imageLicense, String imageArtist, Integer finds,
                       double hintLat, double hintLng, double hintZoom, Integer lastStars, List<Choice> choices,
                       String country) {}

    /** A pin to choose from in easy mode. */
    public record Choice(double latitude, double longitude) {}

    /**
     * What the player has to review. {@code learned} counts every place they found; {@code remembered}
     * the ones they got 3 stars on last time. {@code rewardedTripsLeft} trips still pay today.
     */
    public record Overview(int learned, int landmarks, int wonders, int provinces, int reviewed, int remembered,
                           int minPlaces, int rewardedTripsLeft) {}

    /** Cards are empty when the player hasn't found {@code overview.minPlaces} places yet. */
    public record Deck(List<Card> cards, Overview overview) {}

    public record Guess(String kind, String ref, Double latitude, Double longitude, boolean hintUsed) {}

    /** The answer for one guess: stars 0-3 ({@code inside} = the guess is inside the province). */
    public record Reveal(String kind, String ref, String nameEn, String nameVi, double latitude, double longitude,
                         double distanceKm, boolean inside, int stars, String factEn, String factVi) {}

    public record Finish(List<Guess> rounds) {}

    /**
     * A finished trip. {@code xpAwarded}/{@code coinsAwarded} are 0 when no stars were earned or when
     * today's rewarded trips are used up ({@code rewardCapped}).
     */
    public record FinishResult(List<Reveal> rounds, int stars, int maxStars, int xpAwarded, int coinsAwarded,
                               boolean rewardCapped, Overview overview, ProgressResponseDTO progress) {}
}
