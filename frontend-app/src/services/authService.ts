import apiClient from "./apiClient";
import type { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from "../types/auth";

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
        email?: string;
        username?: string;
        fullName: string | null;
        role: string;
    };
}

function mapRole(backendRole: string): AuthUser["role"] {
    if (backendRole === "SCHOOL_ADMIN") return "SCHOOL";
    return backendRole as AuthUser["role"];
}

function toAvatarText(fullName: string | null, email?: string, username?: string): string {
    if (fullName && fullName.trim()) {
        const parts = fullName.trim().split(/\s+/);
        return parts[parts.length - 1].charAt(0).toUpperCase();
    }
    const id = email || username || "U";
    return id.charAt(0).toUpperCase();
}

function toAuthUser(raw: BackendAuthResponse["user"]): AuthUser {
    return {
        id: raw.id,
        fullName: raw.fullName ?? raw.email ?? raw.username ?? "User",
        email: raw.email,
        username: raw.username,
        role: mapRole(raw.role),
        avatarText: toAvatarText(raw.fullName, raw.email, raw.username),
    };
}

export const authService = {
    async login(payload: LoginPayload): Promise<AuthResponse> {
        const response = await apiClient.post<ApiWrapper<BackendAuthResponse>>(
            "/auth/login",
            {
                identifier: payload.identifier,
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

        return authResponse;
    },

    async register(payload: RegisterPayload): Promise<AuthResponse> {
        const response = await apiClient.post<ApiWrapper<BackendAuthResponse>>(
            "/auth/register",
            payload
        );

        const raw = response.data.data;
        const user = toAuthUser(raw.user);

        const authResponse: AuthResponse = {
            accessToken: raw.accessToken,
            refreshToken: raw.refreshToken,
            user,
        };

        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authResponse));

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
        localStorage.removeItem("jwt_token"); // legacy key from older builds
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

    /** Replace the stored tokens (e.g. after a password change), keeping the user. */
    storeTokens(accessToken: string, refreshToken: string) {
        const auth = this.getStoredAuth();
        if (!auth) return;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...auth, accessToken, refreshToken }));
    },
};