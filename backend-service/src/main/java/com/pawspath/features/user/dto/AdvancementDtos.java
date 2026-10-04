package com.pawspath.features.user.dto;

import java.util.List;

/** Advancement book: trees of goals per tab, derived from existing progress. */
public final class AdvancementDtos {

    private AdvancementDtos() {}

    /**
     * frame: TASK | GOAL | CHALLENGE. parent is null for a tab's root. {@code unlocked} = the parent
     * is reached (or root), i.e. the advancement is visible in the tree.
     */
    public record Advancement(String code, String tab, String parent, String frame, String metric,
                              int target, int value, int rewardXp, boolean unlocked, boolean reached,
                              boolean claimed) {}

    public record State(List<String> tabs, List<Advancement> advancements, ProgressResponseDTO progress) {}

    public record ClaimResult(String code, int xpAwarded, State state) {}
}
