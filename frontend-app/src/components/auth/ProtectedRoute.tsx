import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/auth";

type ProtectedRouteProps = {
    children: ReactNode;
    roles?: UserRole[];
};

export default function ProtectedRoute({
    children,
    roles,
}: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div role="status" className="flex min-h-screen items-center justify-center text-[24px] font-bold text-[#002DAC]">
                Loading...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}