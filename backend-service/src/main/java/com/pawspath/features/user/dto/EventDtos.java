package com.pawspath.features.user.dto;

import java.time.LocalDate;
import java.util.List;

/** Limited-time events (e.g. the Grand Opening): missions to finish during the event and a grand prize. */
public final class EventDtos {

    private EventDtos() {}

    /** {@code progress} is capped at {@code target}; a finished, unclaimed mission can be claimed. */
    public record Mission(String code, int progress, int target, int rewardXp, int rewardCoins, boolean claimed) {}

    /** The grand prize (a shop item that isn't sold), claimable once every mission is claimed. */
    public record Prize(String itemCode, boolean claimable, boolean claimed) {}

    /**
     * An event the player can take part in. Dates are Vietnam days, inclusive. {@code running} is
     * false after {@code endsOn}: progress stops counting, but rewards can still be claimed until
     * {@code claimUntil}. {@code daysLeft} counts today (0 once the event has ended).
     */
    public record State(String code, LocalDate startsOn, LocalDate endsOn, LocalDate claimUntil, LocalDate today,
                        int daysLeft, boolean running, List<Mission> missions, Prize prize) {}

    /** A claimed reward and the event afterwards. {@code itemCode} is set when the prize was claimed. */
    public record ClaimResult(State event, int xpAwarded, int coinsAwarded, String itemCode,
                              ProgressResponseDTO progress) {}
}
