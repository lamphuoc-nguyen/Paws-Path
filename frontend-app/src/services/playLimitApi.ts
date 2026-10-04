import apiClient from "./apiClient";

/** dailyMinutes is null when there is no limit. */
export interface PlayLimit {
    dailyMinutes: number | null;
    breakEveryMinutes: number;
}

/** Minutes a parent can choose (null = no limit); must match PlayLimitService.CHOICES. */
export const PLAY_LIMIT_CHOICES = [30, 45, 60, 90, 120] as const;

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export const playLimitApi = {
    /** The signed-in player's limit and break interval. */
    async mine(): Promise<PlayLimit> {
        const res = await apiClient.get<ApiWrapper<PlayLimit>>("/users/me/play-limit");
        return res.data.data;
    },

    /** A linked child's limit (parents). */
    async forChild(studentId: string): Promise<PlayLimit> {
        const res = await apiClient.get<ApiWrapper<PlayLimit>>(`/users/students/${studentId}/play-limit`);
        return res.data.data;
    },

    /** Sets (or with null, removes) a linked child's daily limit (parents). */
    async set(studentId: string, dailyMinutes: number | null): Promise<PlayLimit> {
        const res = await apiClient.put<ApiWrapper<PlayLimit>>(`/users/students/${studentId}/play-limit`, { dailyMinutes });
        return res.data.data;
    },
};
