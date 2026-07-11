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

export type AuthResponse = {
    accessToken: string;
    refreshToken?: string;
    user: AuthUser;
};