import apiClient from "./apiClient";
import type { AuthResponse, AuthUser, LoginPayload } from "../types/auth";

const AUTH_STORAGE_KEY = "pawpaths_auth";

// Backend wraps all responses in { success, message, data, ... }
interface ApiWrapper<T> {
    success: boolean;
    message?: string;
    data: T;
}

// Shape returned by the backend /auth/* endpoints
interface BackendAuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        fullName: string | null;
        role: string; // "PARENT" | "TEACHER" | "SCHOOL_ADMIN"
    };
}

function mapRole(backendRole: string): AuthUser["role"] {
    if (backendRole === "SCHOOL_ADMIN") return "SCHOOL";
    return backendRole as AuthUser["role"];
}

function toAvatarText(fullName: string | null, email: string): string {
    if (fullName && fullName.trim()) {
        const parts = fullName.trim().split(/\s+/);
        return parts[parts.length - 1].charAt(0).toUpperCase();
    }
    return email.charAt(0).toUpperCase();
}

function toAuthUser(raw: BackendAuthResponse["user"]): AuthUser {
    return {
        id: raw.id,
        fullName: raw.fullName ?? raw.email,
        email: raw.email,
        role: mapRole(raw.role),
        avatarText: toAvatarText(raw.fullName, raw.email),
    };
}

export const authService = {
    async login(payload: LoginPayload): Promise<AuthResponse> {
        const response = await apiClient.post<ApiWrapper<BackendAuthResponse>>(
            "/auth/login",
            {
                identifier: payload.email, // backend field name is "identifier"
                password: payload.password,
            }
        );

        const raw = response.data.data;
        const user = toAuthUser(raw.user);

        const authResponse: AuthResponse = {
            accessToken: raw.accessToken,
            refreshToken: raw.refreshToken,
            user,
        };

        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authResponse));
        localStorage.setItem("jwt_token", authResponse.accessToken);

        return authResponse;
    },

    logout() {
        // Optionally call backend logout endpoint (fire-and-forget)
        const auth = this.getStoredAuth();
        if (auth?.accessToken) {
            apiClient
                .post("/auth/logout")
                .catch(() => {/* ignore errors on logout */});
        }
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