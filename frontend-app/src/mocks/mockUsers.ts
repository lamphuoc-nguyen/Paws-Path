import type { AuthUser, UserRole } from "../types/auth";

export type MockUser = AuthUser & {
    password: string;
};

export const mockUsers: MockUser[] = [
    {
        id: "parent-001",
        fullName: "Nguyễn Văn A",
        email: "parent@pawpaths.com",
        password: "123456",
        role: "PARENT",
        avatarText: "A",
    },
    {
        id: "school-001",
        fullName: "FPT University",
        email: "school@pawpaths.com",
        password: "123456",
        role: "SCHOOL",
        avatarText: "S",
        schoolName: "FPT University",
    },
    {
        id: "teacher-001",
        fullName: "Huỳnh Kha Tư",
        email: "teacher@pawpaths.com",
        password: "123456",
        role: "TEACHER",
        avatarText: "T",
        schoolName: "FPT University",
    },
];

export const roleRedirectMap: Record<UserRole, string> = {
    PARENT: "/parent",
    SCHOOL: "/school",
    TEACHER: "/teacher",
};