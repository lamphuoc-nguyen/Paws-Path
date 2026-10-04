import type { ReactNode } from "react";

import {
    createContext,
    useContext,
    useCallback,
    useMemo,
    useState,
} from "react";

import type { AuthUser, LoginPayload, RegisterPayload } from "../types/auth";
import { authService } from "../services/authService";

type AuthContextValue = {
    user: AuthUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (payload: LoginPayload) => Promise<AuthUser>;
    register: (payload: RegisterPayload) => Promise<AuthUser>;
    logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(
        () => authService.getStoredAuth()?.user ?? null
    );

    const login = useCallback(async (payload: LoginPayload) => {
        const response = await authService.login(payload);

        setUser(response.user);

        return response.user;
    }, []);

    const register = useCallback(async (payload: RegisterPayload) => {
        const response = await authService.register(payload);

        setUser(response.user);

        return response.user;
    }, []);

    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading: false,
            isAuthenticated: !!user,
            login,
            register,
            logout,
        }),
        [user, login, register, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}