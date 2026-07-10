import { defaultSchoolDashboardData } from "../pages/school/schoolData";

import type {
    ClassCreatePayload,
    SchoolDashboardData,
    SchoolPaymentPayload,
    SchoolProfile,
    StudentCreatePayload,
    TeacherCreatePayload,
    TeacherStatus,
} from "../pages/school/schoolTypes";

const STORAGE_KEY = "pawpaths_school_dashboard_mock";

function delay(ms = 350) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function clone<T>(data: T): T {
    return JSON.parse(JSON.stringify(data)) as T;
}

function readData(): SchoolDashboardData {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
        const initialData = clone(defaultSchoolDashboardData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        return initialData;
    }

    try {
        return JSON.parse(raw) as SchoolDashboardData;
    } catch {
        const fallback = clone(defaultSchoolDashboardData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
    }
}

function writeData(data: SchoolDashboardData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function createId(prefix: string) {
    return `${prefix}-${Date.now()}`;
}

export const schoolService = {
    async getDashboard(): Promise<SchoolDashboardData> {
        await delay();
        return readData();
    },

    async createClass(
        payload: ClassCreatePayload
    ): Promise<SchoolDashboardData> {
        await delay();

        if (!payload.grade.trim()) {
            throw new Error("Vui lòng chọn khối lớp.");
        }

        if (!payload.className.trim()) {
            throw new Error("Vui lòng nhập tên lớp.");
        }

        if (!payload.teacherId.trim()) {
            throw new Error("Vui lòng chọn giáo viên chủ nhiệm.");
        }

        const data = readData();

        const group = data.gradeGroups.find(
            (item) => item.grade === payload.grade
        );

        if (!group) {
            throw new Error("Khối lớp không tồn tại.");
        }

        const existed = group.classes.some(
            (item) =>
                item.name.trim().toLowerCase() ===
                payload.className.trim().toLowerCase()
        );

        if (existed) {
            throw new Error("Lớp này đã tồn tại.");
        }

        group.classes.push({
            id: createId("class"),
            name: payload.className,
            grade: payload.grade,
            teacherId: payload.teacherId,
            studentCount: 34,
        });

        const classCode = payload.className.replace("Class ", "").toUpperCase();

        data.recentClassAccounts = [
            {
                id: createId("row"),
                fullName: "Nguyen Van B",
                role: "student",
                parentLinkCode: `PP-${classCode}-034`,
            },
            {
                id: createId("row"),
                fullName: "Tran Minh Anh",
                role: "Student",
                parentLinkCode: `PP-${classCode}-128`,
            },
            {
                id: createId("row"),
                fullName: "Le Gia Bao",
                role: "Student",
                parentLinkCode: `PP-${classCode}-246`,
            },
            {
                id: createId("row"),
                fullName: "Pham Khanh Linh",
                role: "Student",
                parentLinkCode: `PP-${classCode}-512`,
            },
        ];

        data.students.push(
            {
                id: createId("student"),
                name: "Nguyen Van B",
                className: classCode,
                linkedParent: "Not linked",
                recentActivity: "Just created",
                status: "Active",
            },
            {
                id: createId("student"),
                name: "Tran Minh Anh",
                className: classCode,
                linkedParent: "Not linked",
                recentActivity: "Just created",
                status: "Active",
            }
        );

        data.stats.totalClasses += 1;
        data.stats.totalStudents += 2;

        writeData(data);
        return data;
    },

    async addTeacher(
        payload: TeacherCreatePayload
    ): Promise<SchoolDashboardData> {
        await delay();

        if (!payload.name.trim()) {
            throw new Error("Tên giáo viên không được để trống.");
        }

        if (!payload.email.trim()) {
            throw new Error("Email giáo viên không được để trống.");
        }

        const data = readData();

        const existed = data.teachers.some(
            (teacher) =>
                teacher.email.toLowerCase() === payload.email.toLowerCase()
        );

        if (existed) {
            throw new Error("Email giáo viên đã tồn tại.");
        }

        data.teachers.push({
            id: createId("teacher"),
            name: payload.name,
            email: payload.email,
            assigned: payload.assigned || "Geography – Unassigned",
            status: "Not Activated",
        });

        writeData(data);
        return data;
    },

    async updateTeacherStatus(
        teacherId: string,
        status: TeacherStatus
    ): Promise<SchoolDashboardData> {
        await delay();

        const data = readData();

        const teacher = data.teachers.find((item) => item.id === teacherId);

        if (!teacher) {
            throw new Error("Không tìm thấy giáo viên.");
        }

        teacher.status = status;

        writeData(data);
        return data;
    },

    async addStudent(
        payload: StudentCreatePayload
    ): Promise<SchoolDashboardData> {
        await delay();

        if (!payload.name.trim()) {
            throw new Error("Tên học sinh không được để trống.");
        }

        if (!payload.className.trim()) {
            throw new Error("Vui lòng chọn lớp.");
        }

        const data = readData();

        data.students.push({
            id: createId("student"),
            name: payload.name,
            className: payload.className,
            linkedParent: payload.linkedParent || "Not linked",
            recentActivity: "Just added",
            status: "Active",
        });

        data.stats.totalStudents += 1;

        writeData(data);
        return data;
    },

    async confirmSchoolPayment(
        payload: SchoolPaymentPayload
    ): Promise<SchoolDashboardData> {
        await delay(600);

        if (!payload.receiptFileName.trim()) {
            throw new Error("Vui lòng chọn file biên lai chuyển khoản.");
        }

        const data = readData();

        data.billing.status = "Pending";
        data.billing.autoRenewal = true;

        writeData(data);
        return data;
    },

    async saveSchoolProfile(
        profile: SchoolProfile
    ): Promise<SchoolDashboardData> {
        await delay();

        if (!profile.schoolName.trim()) {
            throw new Error("Tên trường không được để trống.");
        }

        if (!profile.schoolEmail.trim()) {
            throw new Error("Email trường không được để trống.");
        }

        const data = readData();
        data.profile = profile;

        writeData(data);
        return data;
    },

    async toggleAutoRenewal(
        value: boolean
    ): Promise<SchoolDashboardData> {
        await delay();

        const data = readData();
        data.billing.autoRenewal = value;

        writeData(data);
        return data;
    },

    async removeAdmin(adminId: string): Promise<SchoolDashboardData> {
        await delay();

        const data = readData();

        const admin = data.admins.find((item) => item.id === adminId);

        if (!admin) {
            throw new Error("Không tìm thấy admin.");
        }

        if (!admin.removable) {
            throw new Error("Không thể xóa Owner.");
        }

        data.admins = data.admins.filter((item) => item.id !== adminId);

        writeData(data);
        return data;
    },

    async resetMockData(): Promise<SchoolDashboardData> {
        await delay();

        const data = clone(defaultSchoolDashboardData);
        writeData(data);

        return data;
    },
};