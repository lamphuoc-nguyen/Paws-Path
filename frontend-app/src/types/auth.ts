export type UserRole = "PARENT" | "SCHOOL" | "TEACHER";

export type AuthUser = {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    avatarText: string;
    schoolName?: string;
};

export type LoginPayload = {
    email: string;
    password: string;
};

export type AuthResponse = {
    accessToken: string;
    refreshToken?: string;
    user: AuthUser;
};