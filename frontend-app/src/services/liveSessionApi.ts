import apiClient from "./apiClient";

/** The student's class and its running session (sessionId/status null when nothing runs). */
export interface StudentLiveSession {
    classId: string;
    sessionId: string | null;
    status: "ACTIVE" | "PAUSED" | null;
}

export const liveSessionApi = {
    /**
     * GET /student/live-session (raw body, like the other /student endpoints). Null when the
     * student is not in a class (204) or the lookup fails: the map then simply doesn't follow.
     */
    async mine(): Promise<StudentLiveSession | null> {
        try {
            const res = await apiClient.get<StudentLiveSession | "">("/student/live-session");
            return res.status === 204 || !res.data ? null : res.data;
        } catch {
            return null;
        }
    },
};
