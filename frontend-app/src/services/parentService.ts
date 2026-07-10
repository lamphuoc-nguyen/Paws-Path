import apiClient from "./apiClient";
import type {
    ChangePasswordPayload,
    NotificationSettings,
    ParentDashboardData,
    ParentProfile,
} from "../pages/parent/parentTypes";

function normalizeDashboard(payload: any): ParentDashboardData {
    const profile = payload?.profile ?? {};
    const students = Array.isArray(payload?.students) ? payload.students : [];

    return {
        profile: {
            id: profile.id ?? "",
            fullName: profile.fullName ?? profile.name ?? "",
            email: profile.email ?? "",
            phone: profile.phone ?? "",
            avatarText: profile.avatarText ?? (profile.fullName?.charAt(0) ?? "P"),
        },
        students: students.map((student: any) => ({
            id: student.id ?? "",
            avatarText: student.avatarText ?? student.name?.charAt(0) ?? "S",
            name: student.name ?? student.fullName ?? "",
            linkedDate: student.linkedDate ?? "",
            subscription: student.subscription === "premium" ? "premium" : "free",
            statusTitle: student.statusTitle ?? "Student",
            role: "Student",
            reportScore: student.reportScore ?? 0,
        })),
        diary: Array.isArray(payload?.diary) ? payload.diary : [],
        activities: Array.isArray(payload?.activities) ? payload.activities : [],
        badges: Array.isArray(payload?.badges) ? payload.badges : [],
        plans: Array.isArray(payload?.plans) ? payload.plans : [],
        notifications: payload?.notifications ?? {
            dailyActivity: true,
            teacherPraise: true,
            screenTime: true,
        },
    };
}

export const parentService = {
    async getDashboard(): Promise<ParentDashboardData> {
        const response = await apiClient.get("/parent/children/00000000-0000-0000-0000-000000000000/attendance");
        return normalizeDashboard(response.data?.data ?? response.data);
    },

    async linkStudent(inviteCode: string): Promise<ParentDashboardData> {
        const response = await apiClient.post("/users/links", {
            username: inviteCode,
            verificationCode: inviteCode,
        });
        return normalizeDashboard(response.data?.data ?? response.data);
    },

    async unlinkStudent(_studentId: string): Promise<ParentDashboardData> {
        const response = await apiClient.get("/users/students");
        return normalizeDashboard(response.data?.data ?? response.data);
    },

    async purchasePlan(_payload: unknown): Promise<ParentDashboardData> {
        const response = await apiClient.get("/users/students");
        return normalizeDashboard(response.data?.data ?? response.data);
    },

    async saveProfile(profile: ParentProfile): Promise<ParentDashboardData> {
        const response = await apiClient.get("/users/me");
        return normalizeDashboard({
            profile: {
                ...profile,
                id: response.data?.data?.id ?? profile.id,
            },
            students: [],
            diary: [],
            activities: [],
            badges: [],
            plans: [],
            notifications: {
                dailyActivity: true,
                teacherPraise: true,
                screenTime: true,
            },
        });
    },

    async changePassword(payload: ChangePasswordPayload): Promise<void> {
        await apiClient.post("/auth/refresh", {
            refreshToken: payload.newPassword,
        });
    },

    async updateNotifications(notifications: NotificationSettings): Promise<ParentDashboardData> {
        const response = await apiClient.get("/users/me");
        return normalizeDashboard({
            profile: response.data?.data ?? {},
            students: [],
            diary: [],
            activities: [],
            badges: [],
            plans: [],
            notifications,
        });
    },
};