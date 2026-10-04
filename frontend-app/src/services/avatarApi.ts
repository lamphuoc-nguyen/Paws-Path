import apiClient from "./apiClient";

interface ApiWrapper<T> {
    success: boolean;
    message?: string;
    data: T;
}

interface ProfileResponse {
    avatarCode?: string | null;
}

/** The signed-in player's DiceBear avatar code ("style:seed"), or null for the default. */
export const avatarApi = {
    async get(): Promise<string | null> {
        const res = await apiClient.get<ApiWrapper<ProfileResponse>>("/users/me");
        return res.data.data.avatarCode ?? null;
    },

    async save(avatarCode: string | null): Promise<string | null> {
        const res = await apiClient.put<ApiWrapper<ProfileResponse>>("/users/me/avatar", { avatarCode });
        return res.data.data.avatarCode ?? null;
    },
};
