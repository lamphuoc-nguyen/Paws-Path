export type UserRole = "PARENT" | "SCHOOL" | "TEACHER" | "STUDENT" | "ADMIN";

export type AuthUser = {
    id: string;
    fullName: string;
    email?: string;
    username?: string;
    role: UserRole;
    avatarText: string;
    schoolName?: string;
};

export type LoginPayload = {
    identifier: string;
    password: string;
};

export type RegisterPayload = {
    fullName: string;
    email: string;
    password: string;
    role: string;
    relationshipType?: string;
};

export type AuthResponse = {
    accessToken: string;
    /** Legacy: only sessions started before the httpOnly refresh cookie still have it. */
    refreshToken?: string;
    user: AuthUser;
};