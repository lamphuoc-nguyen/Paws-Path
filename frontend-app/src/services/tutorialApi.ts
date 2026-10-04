import apiClient from "./apiClient";

interface ApiWrapper<T> {
    success: boolean;
    data: T;
}

export type TutorialOutcome = "DONE" | "SKIPPED";

export interface TutorialState {
    seen: boolean;
    outcome: TutorialOutcome | null;
}

/** Whether the player has seen Mai's tutorial, remembered per account (any device). */
export const tutorialApi = {
    async get(): Promise<TutorialState> {
        const res = await apiClient.get<ApiWrapper<TutorialState>>("/tutorial");
        return res.data.data;
    },
    async save(outcome: TutorialOutcome): Promise<void> {
        await apiClient.put("/tutorial", { outcome });
    },
    async clear(): Promise<void> {
        await apiClient.delete("/tutorial");
    },
};
