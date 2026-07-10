import apiClient from "./apiClient";
import type { AuthResponse, AuthUser, LoginPayload, UserRole } from "../types/auth";
import { mockUsers } from "../mocks/mockUsers";

const AUTH_STORAGE_KEY = "pawpaths_auth";
const USE_MOCK = import.meta.env.VITE_USE_MOCK_AUTH === "true";

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeAuthResponse(payload: any): AuthResponse {
    const userPayload = payload?.user ?? {};
    const role = String(userPayload.role ?? "PARENT").toUpperCase() as UserRole;

    return {
        accessToken: payload?.accessToken,
        refreshToken: payload?.refreshToken,
        user: {
            id: userPayload.id ?? "",
            fullName: userPayload.fullName ?? userPayload.name ?? "",
            email: userPayload.email ?? "",
            role,
            avatarText: userPayload.fullName?.charAt(0) ?? userPayload.email?.charAt(0) ?? "U",
            schoolName: userPayload.schoolName,
        },
    };
}

function getErrorMessage(error: unknown): string {
    if (typeof error === "string") {
        return error;
    }

    if (error instanceof Error) {
        return error.message;
    }

    const axiosError = error as { response?: { data?: { message?: string; error?: string } } };
    return axiosError?.response?.data?.message ?? axiosError?.response?.data?.error ?? "Đăng nhập thất bại";
}

export const authService = {
    async login(payload: LoginPayload): Promise<AuthResponse> {
        if (USE_MOCK) {
            await sleep(500);

            const foundUser = mockUsers.find(
                (user) =>
                    user.email.toLowerCase() === payload.email.trim().toLowerCase() &&
                    user.password === payload.password
            );

            if (!foundUser) {
                throw new Error("Email hoặc mật khẩu không đúng");
            }

            const { password, ...userWithoutPassword } = foundUser;

            const response: AuthResponse = {
                accessToken: `mock-token-${foundUser.role.toLowerCase()}`,
                refreshToken: `mock-refresh-token-${foundUser.role.toLowerCase()}`,
                user: userWithoutPassword,
            };

            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response));

            return response;
        }

        try {
            const response = await apiClient.post("/auth/login", payload);
            const wrappedPayload = response.data?.data ?? response.data;

            if (!wrappedPayload?.accessToken || !wrappedPayload?.user?.email) {
                throw new Error("Đăng nhập thất bại");
            }

            const data = normalizeAuthResponse(wrappedPayload);
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
            return data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    async logout() {
        try {
            if (!USE_MOCK) {
                await apiClient.post("/auth/logout");
            }
        } catch {
            // Ignore logout errors and clear local state.
        } finally {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        }
    },

    getStoredAuth(): AuthResponse | null {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);

        if (!raw) return null;

        try {
            return JSON.parse(raw) as AuthResponse;
        } catch {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            return null;
        }
    },

    getCurrentUser(): AuthUser | null {
        const auth = this.getStoredAuth();
        return auth?.user ?? null;
    },

    getAccessToken(): string | null {
        const auth = this.getStoredAuth();
        return auth?.accessToken ?? null;
    },
};