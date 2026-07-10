import type { AuthResponse, AuthUser, LoginPayload } from "../types/auth";
import { mockUsers } from "../mocks/mockUsers";

const AUTH_STORAGE_KEY = "pawpaths_auth";

const USE_MOCK = true;

// Sau này đổi thành URL backend thật
const API_BASE_URL = "http://localhost:8080/api";

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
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

        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error("Đăng nhập thất bại");
        }

        const data = (await response.json()) as AuthResponse;

        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));

        return data;
    },

    logout() {
        localStorage.removeItem(AUTH_STORAGE_KEY);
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