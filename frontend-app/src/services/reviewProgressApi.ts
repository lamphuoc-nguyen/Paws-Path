import apiClient from "./apiClient";

/**
 * What a student remembers from Memory Trip and Memory Quiz. placesLearned / placesRemembered:
 * Memory Trip (3 stars last time); thingsLearned / thingsMastered: Memory Quiz (memory level 3+).
 */
export interface ReviewSummary {
    studentId: string;
    placesLearned: number;
    placesReviewed: number;
    placesRemembered: number;
    thingsLearned: number;
    thingsPractised: number;
    thingsMastered: number;
    sessionsThisWeek: number;
    /** ISO instant of the last finished trip or quiz; null if never played. */
    lastPlayedAt: string | null;
    /** Learned but not remembered in the last 7 days: what a review game would help with now. */
    placesDue: number;
    thingsDue: number;
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const reviewProgressApi = {
    /** The signed-in player's own progress (the lobby nudge). */
    async mine(): Promise<ReviewSummary> {
        const res = await apiClient.get<ApiWrapper<ReviewSummary>>("/review/progress");
        return res.data.data;
    },

    /** A linked child's progress (parents). */
    async forChild(studentId: string): Promise<ReviewSummary> {
        const res = await apiClient.get<ApiWrapper<ReviewSummary>>(`/users/students/${studentId}/review-progress`);
        return res.data.data;
    },

    /** Every student in a class (the class's teacher). */
    async forClass(classId: string): Promise<ReviewSummary[]> {
        const res = await apiClient.get<ApiWrapper<ReviewSummary[]>>(`/teacher/classes/${classId}/review-progress`);
        return res.data.data;
    },
};
