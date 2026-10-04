import apiClient from "./apiClient";
import type { Sticker } from "./stickerApi";
import type { ProgressResponse } from "./progressApi";

export type QuizKind = "LANDMARK" | "WONDER" | "SPECIES";
export type QuizType =
    | "LANDMARK_NAME"
    | "LANDMARK_COUNTRY"
    | "WONDER_NAME"
    | "WONDER_RIDDLE"
    | "SPECIES_TYPE"
    | "SPECIES_PLACE"
    | "SPECIES_REGION"
    | "SPECIES_WHY";

/** Highest memory level; from MASTERED_LEVEL an item counts as mastered. */
export const MAX_LEVEL = 5;
export const MASTERED_LEVEL = 3;

/** An answer button. Labels are null for SPECIES_TYPE (value is FLORA, FAUNA or MINERAL). */
export interface QuizOption {
    value: string;
    labelEn: string | null;
    labelVi: string | null;
}

/** A question about something the player learned; the right answer isn't included. */
export interface QuizQuestion {
    type: QuizType;
    kind: QuizKind;
    ref: string;
    /** The thing asked about (null when its name is the answer). */
    subjectEn: string | null;
    subjectVi: string | null;
    /** Extra text, e.g. the wonder's riddle. */
    promptEn: string | null;
    promptVi: string | null;
    imageUrl: string | null;
    imagePageUrl: string | null;
    imageLicense: string | null;
    imageArtist: string | null;
    options: QuizOption[];
    /** Memory level 0-5: higher levels get harder questions. */
    level: number;
    /** Province name (the same in every language), for SPECIES_REGION and SPECIES_WHY ("which region is {place} in?", "why does it do well in {place}?"). */
    place: string | null;
}

export interface QuizOverview {
    learned: number;
    landmarks: number;
    wonders: number;
    species: number;
    practised: number;
    /** Items at memory level 3 or more. */
    mastered: number;
    minItems: number;
    rewardedQuizzesLeft: number;
}

export interface QuizDeck {
    /** Empty until the player has learned `overview.minItems` things. */
    questions: QuizQuestion[];
    overview: QuizOverview;
}

/** Something the player has learned (for Mai's quiz). */
export interface QuizTopic {
    kind: QuizKind;
    nameEn: string;
    nameVi: string | null;
}

export interface QuizAnswer {
    type: QuizType;
    ref: string;
    answer: string;
}

export interface QuizResult {
    type: QuizType;
    kind: QuizKind;
    ref: string;
    correct: boolean;
    /** The right answer's value and label (labels are null for SPECIES_TYPE). */
    answer: string;
    answerLabelEn: string | null;
    answerLabelVi: string | null;
    factEn: string | null;
    factVi: string | null;
}

export interface QuizRound {
    result: QuizResult;
    nameEn: string;
    nameVi: string | null;
    levelBefore: number;
    levelAfter: number;
}

export interface QuizFinishResult {
    rounds: QuizRound[];
    correct: number;
    total: number;
    xpAwarded: number;
    coinsAwarded: number;
    /** Answers were right but today's rewarded quizzes were used up. */
    rewardCapped: boolean;
    overview: QuizOverview;
    progress: ProgressResponse;
    /** Album stickers earned by this quiz (things that just reached the mastered level). */
    newStickers: Sticker[];
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const quizApi = {
    async deck(questions = 5): Promise<QuizDeck> {
        const res = await apiClient.get<ApiWrapper<QuizDeck>>("/quiz/deck", { params: { questions } });
        return res.data.data;
    },

    /** Things the player learned, the ones most in need of review first (for Mai's AI quiz). */
    async topics(limit = 8): Promise<QuizTopic[]> {
        const res = await apiClient.get<ApiWrapper<QuizTopic[]>>("/quiz/topics", { params: { limit } });
        return res.data.data;
    },

    /** Checks one answer (nothing is saved). */
    async answer(answer: QuizAnswer): Promise<QuizResult> {
        const res = await apiClient.post<ApiWrapper<QuizResult>>("/quiz/answer", answer);
        return res.data.data;
    },

    /** Re-checks the whole quiz on the server, moves memory levels and pays the daily rewards. */
    async finish(answers: QuizAnswer[]): Promise<QuizFinishResult> {
        const res = await apiClient.post<ApiWrapper<QuizFinishResult>>("/quiz/finish", { answers });
        return res.data.data;
    },
};
