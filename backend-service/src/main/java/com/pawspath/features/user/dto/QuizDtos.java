package com.pawspath.features.user.dto;

import java.util.List;

/** Memory Quiz: multiple-choice questions about what the player has already learned. */
public final class QuizDtos {

    private QuizDtos() {}

    /** One answer button. Labels are null for SPECIES_TYPE (the client translates FLORA/FAUNA/MINERAL). */
    public record Option(String value, String labelEn, String labelVi) {}

    /**
     * A question about one learned item. {@code type} decides the wording:
     * LANDMARK_NAME / WONDER_NAME (photo, pick the name), LANDMARK_COUNTRY (pick the country of
     * {@code subject}), WONDER_RIDDLE ({@code prompt} is the riddle, pick the wonder), SPECIES_TYPE
     * (plant, animal or mineral?), SPECIES_PLACE (where did you find {@code subject}?), SPECIES_WHY (why
     * does {@code subject} do well in {@code place}? Options are reasons, valued {@code provinceSlug:reasonCode}).
     * {@code level} is the item's memory level (0-5); higher levels get harder question types and more options.
     * {@code place} is a province name (the same in every language), only set for SPECIES_WHY.
     */
    public record Question(String type, String kind, String ref, String subjectEn, String subjectVi,
                           String promptEn, String promptVi, String imageUrl, String imagePageUrl,
                           String imageLicense, String imageArtist, List<Option> options, int level,
                           String place) {}

    /**
     * What the player can be quizzed on. {@code mastered} items are at memory level 3 or more.
     * {@code rewardedQuizzesLeft} quizzes still pay today.
     */
    public record Overview(int learned, int landmarks, int wonders, int species, int practised, int mastered,
                           int minItems, int rewardedQuizzesLeft) {}

    /** Questions are empty when the player hasn't learned {@code overview.minItems} things yet. */
    public record Deck(List<Question> questions, Overview overview) {}

    public record Answer(String type, String ref, String answer) {}

    /** Something the player has learned, for Mai's quiz to ask about (kind: LANDMARK, WONDER or SPECIES). */
    public record Topic(String kind, String nameEn, String nameVi) {}

    /** The checked answer, with the right one and something to remember. */
    public record Result(String type, String kind, String ref, boolean correct, String answer,
                         String answerLabelEn, String answerLabelVi, String factEn, String factVi) {}

    public record Finish(List<Answer> answers) {}

    /** One finished question and how its memory level moved. */
    public record Round(Result result, String nameEn, String nameVi, int levelBefore, int levelAfter) {}

    /**
     * A finished quiz. {@code xpAwarded}/{@code coinsAwarded} are 0 when nothing was right or when
     * today's rewarded quizzes are used up ({@code rewardCapped}). {@code newStickers}: album
     * stickers earned by this quiz (things that just reached the mastered level).
     */
    public record FinishResult(List<Round> rounds, int correct, int total, int xpAwarded, int coinsAwarded,
                               boolean rewardCapped, Overview overview, ProgressResponseDTO progress,
                               List<StickerDtos.Sticker> newStickers) {}
}
