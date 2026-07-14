import apiClient from './apiClient';

export interface ProgressResponse {
  currentLevel: number;
  totalXp: number;
  xpRequiredForCurrentLevel: number;
  xpRequiredForNextLevel: number;
}

export interface DiscoveryPayload {
  provinceId: string;
  interactableId: string;
}

export interface ProvinceProgress {
  provinceId: string;
  currentDiscoveries: number;
  totalInteractables: number;
  isCompleted: boolean;
}

/**
 * Fetches bulk province progress for a specific user.
 * 
 * @param userId the ID of the user
 * @returns a promise that resolves to an array of ProvinceProgress
 */
export const fetchAllProvincesProgress = async (userId: string | number): Promise<ProvinceProgress[]> => {
  try {
    const response = await apiClient.get<any>(`/users/${userId}/provinces/progress`);
    // The backend wraps responses in an ApiResponse object: { success, data, message }
    return response.data.data || response.data;
  } catch (error) {
    console.error(`Failed to fetch province progress for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Fetches the current XP and level progress for a specific user.
 * 
 * @param userId the ID of the user
 * @returns a promise that resolves to the ProgressResponse
 */
export const fetchUserProgress = async (userId: string | number): Promise<ProgressResponse> => {
  try {
    const response = await apiClient.get<ProgressResponse>(`/users/${userId}/progress`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch progress for user ${userId}:`, error);
    throw error; // Re-throw to allow component-level handling if needed
  }
};

/**
 * Adds XP to a user and returns their updated progress.
 * 
 * @param userId the ID of the user
 * @param xpAmount the amount of XP to award
 * @returns a promise that resolves to the updated ProgressResponse
 */
export const addXpToUser = async (userId: string | number, xpAmount: number): Promise<ProgressResponse> => {
  try {
    const response = await apiClient.post<ProgressResponse>(`/users/${userId}/xp`, { xpToAdd: xpAmount });
    return response.data;
  } catch (error) {
    console.error(`Failed to add ${xpAmount} XP to user ${userId}:`, error);
    throw error;
  }
};

/**
 * Records a new map discovery for the user.
 * 
 * @param userId the ID of the user
 * @param payload the provinceId and interactableId discovered
 * @returns a promise that resolves to the updated ProgressResponse, or null if already discovered (409)
 */
export const recordMapDiscovery = async (
  userId: string | number,
  payload: DiscoveryPayload
): Promise<ProgressResponse | null> => {
  try {
    const response = await apiClient.post<ProgressResponse>(`/users/${userId}/discoveries`, payload);
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.status === 409) {
      console.warn(`User ${userId} already discovered ${payload.interactableId} in ${payload.provinceId}`);
      return null;
    }
    console.error(`Failed to record discovery for user ${userId}:`, error);
    throw error;
  }
};
