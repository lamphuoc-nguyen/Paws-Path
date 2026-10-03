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
}

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const reviewProgressApi = {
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
