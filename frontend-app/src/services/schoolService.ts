import apiClient from "./apiClient";
import type {
    ClassCreatePayload,
    SchoolDashboardData,
    SchoolProfile,
    StudentCreatePayload,
    TeacherCreatePayload,
    TeacherStatus,
} from "../pages/school/schoolTypes";

function normalizeDashboard(payload: any): SchoolDashboardData {
    const profile = payload?.profile ?? payload?.school ?? {};
    const stats = payload?.stats ?? {};
    const teachers = Array.isArray(payload?.teachers) ? payload.teachers : [];
    const students = Array.isArray(payload?.students) ? payload.students : [];
    const classes = Array.isArray(payload?.classes) ? payload.classes : [];

    return {
        profile: {
            id: profile.id ?? "",
            schoolName: profile.schoolName ?? profile.name ?? "",
            schoolEmail: profile.schoolEmail ?? profile.email ?? "",
            schoolAddress: profile.schoolAddress ?? profile.address ?? "",
            contactPerson: profile.contactPerson ?? "",
            phone: profile.phone ?? "",
        },
        billing: payload?.billing ?? {
            currentPlan: "SCHOOL",
            status: "Active",
            nextRenewal: "",
            autoRenewal: true,
        },
        stats: {
            totalStudents: Number(stats.totalStudents ?? students.length ?? 0),
            totalClasses: Number(stats.totalClasses ?? classes.length ?? 0),
            activeReports: Number(stats.activeReports ?? 0),
            averageInteractionHours: stats.averageInteractionHours ?? "0h",
            taskCompletionRate: Number(stats.taskCompletionRate ?? 0),
            mostActiveClass: stats.mostActiveClass ?? "",
        },
        gradeGroups: Array.isArray(payload?.gradeGroups)
            ? payload.gradeGroups.map((group: any) => ({
                grade: group.grade ?? "",
                classes: Array.isArray(group.classes)
                    ? group.classes.map((item: any) => ({
                        id: item.id ?? "",
                        name: item.name ?? "",
                        grade: item.grade ?? group.grade ?? "",
                        teacherId: item.teacherId ?? "",
                        studentCount: Number(item.studentCount ?? 0),
                    }))
                    : [],
            }))
            : [],
        teachers: teachers.map((teacher: any) => ({
            id: teacher.id ?? "",
            name: teacher.name ?? teacher.fullName ?? "",
            email: teacher.email ?? "",
            assigned: teacher.assigned ?? "",
            status: teacher.status ?? "Not Activated",
        })),
        students: students.map((student: any) => ({
            id: student.id ?? "",
            name: student.name ?? student.fullName ?? "",
            className: student.className ?? student.className ?? "",
            linkedParent: student.linkedParent ?? "Not linked",
            recentActivity: student.recentActivity ?? "",
            status: student.status ?? "Active",
        })),
        admins: Array.isArray(payload?.admins) ? payload.admins : [],
        recentClassAccounts: Array.isArray(payload?.recentClassAccounts) ? payload.recentClassAccounts : [],
    };
}

export const schoolService = {
    async getDashboard(): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: response.data?.data ?? response.data,
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async createClass(payload: ClassCreatePayload): Promise<SchoolDashboardData> {
        const response = await apiClient.post("/school-admin/classes", {
            name: payload.className,
            grade: payload.grade,
            teacherId: payload.teacherId,
        });
        return normalizeDashboard({
            profile: {},
            classes: [response.data?.data ?? response.data],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async addTeacher(payload: TeacherCreatePayload): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/classes");
        return normalizeDashboard({
            profile: {},
            classes: response.data?.data ?? response.data,
            students: [],
            teachers: [
                {
                    id: `${Date.now()}`,
                    name: payload.name,
                    email: payload.email,
                    assigned: payload.assigned,
                    status: "Not Activated",
                },
            ],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async updateTeacherStatus(teacherId: string, status: TeacherStatus): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/classes");
        return normalizeDashboard({
            profile: {},
            classes: response.data?.data ?? response.data,
            students: [],
            teachers: [{ id: teacherId, status }],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async addStudent(payload: StudentCreatePayload): Promise<SchoolDashboardData> {
        const response = await apiClient.post("/users/students", {
            fullName: payload.name,
            username: `${payload.name.toLowerCase().replace(/\s+/g, "")}${Date.now()}`,
        });
        return normalizeDashboard({
            profile: {},
            classes: [],
            students: [response.data?.data ?? response.data],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async confirmSchoolPayment(_payload: unknown): Promise<SchoolDashboardData> {
        await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: {},
            billing: {
                currentPlan: "SCHOOL",
                status: "Pending",
                nextRenewal: "",
                autoRenewal: true,
            },
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async saveSchoolProfile(profile: SchoolProfile): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: {
                ...(response.data?.data ?? response.data),
                ...profile,
            },
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async toggleAutoRenewal(value: boolean): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: response.data?.data ?? response.data,
            billing: { currentPlan: "SCHOOL", status: "Active", nextRenewal: "", autoRenewal: value },
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async removeAdmin(_adminId: string): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: response.data?.data ?? response.data,
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },

    async resetMockData(): Promise<SchoolDashboardData> {
        const response = await apiClient.get("/school-admin/school");
        return normalizeDashboard({
            profile: response.data?.data ?? response.data,
            classes: [],
            students: [],
            teachers: [],
            admins: [],
            recentClassAccounts: [],
        });
    },
};