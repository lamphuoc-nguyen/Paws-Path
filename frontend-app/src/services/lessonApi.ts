import apiClient from "./apiClient";
import type { ProgressResponse } from "./progressApi";

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export interface LessonProgress {
    code: string;
    xp: number;
    completed: boolean;
    /** Quick-check questions right on the first try, out of `questions`. */
    bestScore: number;
    questions: number;
}

export interface LessonCompleteResult {
    code: string;
    firstTime: boolean;
    xpAwarded: number;
    coinsAwarded: number;
    progress: ProgressResponse;
    lessons: LessonProgress[];
}

/** Geology lessons (Learn panel): which ones are finished, and finishing one (XP the first time). */
export const lessonApi = {
    async list(): Promise<LessonProgress[]> {
        const res = await apiClient.get<ApiWrapper<LessonProgress[]>>("/lessons");
        return res.data.data;
    },
    async complete(code: string, score: number, questions: number): Promise<LessonCompleteResult> {
        const res = await apiClient.post<ApiWrapper<LessonCompleteResult>>(`/lessons/${encodeURIComponent(code)}/complete`, { score, questions });
        return res.data.data;
    },
};
