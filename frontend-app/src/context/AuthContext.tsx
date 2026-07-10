import type { ReactNode } from "react";

import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import type { AuthUser, LoginPayload } from "../types/auth";
import { authService } from "../services/authService";

type AuthContextValue = {
    user: AuthUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (payload: LoginPayload) => Promise<AuthUser>;
    logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedAuth = authService.getStoredAuth();

        if (storedAuth?.user) {
            setUser(storedAuth.user);
        }

        setLoading(false);
    }, []);

    async function login(payload: LoginPayload) {
        const response = await authService.login(payload);

        setUser(response.user);

        return response.user;
    }

    function logout() {
        authService.logout();
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: !!user,
                login,
                logout,
            }}
        >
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