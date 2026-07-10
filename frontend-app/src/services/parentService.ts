import { defaultParentDashboardData } from "../pages/parent/parentMockData";
import type {
    ChangePasswordPayload,
    NotificationSettings,
    ParentDashboardData,
    ParentProfile,
    PaymentPayload,
} from "../pages/parent/parentTypes";

const STORAGE_KEY = "pawpaths_parent_dashboard_mock";
const MOCK_PASSWORD = "123456";

function delay(ms = 350) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function clone<T>(data: T): T {
    return JSON.parse(JSON.stringify(data)) as T;
}

function readData(): ParentDashboardData {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
        const initialData = clone(defaultParentDashboardData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        return initialData;
    }

    try {
        return JSON.parse(raw) as ParentDashboardData;
    } catch {
        const fallback = clone(defaultParentDashboardData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
    }
}

function writeData(data: ParentDashboardData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const parentService = {
    async getDashboard(): Promise<ParentDashboardData> {
        await delay();
        return readData();
    },

    async linkStudent(inviteCode: string): Promise<ParentDashboardData> {
        await delay();

        const code = inviteCode.trim().toUpperCase();

        if (!code) {
            throw new Error("Vui lòng nhập invite code.");
        }

        if (code !== "PP-6D-034" && code !== "PP-8C-999") {
            throw new Error("Invite code không hợp lệ.");
        }

        const data = readData();

        const existed = data.students.some((student) => student.id === "student-d");

        if (existed) {
            throw new Error("Học sinh này đã được liên kết.");
        }

        data.students.push({
            id: "student-d",
            avatarText: "D",
            name: "Nguyen Van D",
            linkedDate: "20/07/2026",
            subscription: "free",
            statusTitle: "Account needs upgrading",
            role: "Student",
            reportScore: 34,
        });

        writeData(data);
        return data;
    },

    async unlinkStudent(studentId: string): Promise<ParentDashboardData> {
        await delay();

        const data = readData();

        data.students = data.students.filter((student) => student.id !== studentId);
        data.diary = data.diary.filter((item) => item.studentId !== studentId);
        data.activities = data.activities.filter(
            (item) => item.studentId !== studentId
        );

        writeData(data);
        return data;
    },

    async purchasePlan(payload: PaymentPayload): Promise<ParentDashboardData> {
        await delay(600);

        if (!payload.cardNumber.trim()) {
            throw new Error("Vui lòng nhập số thẻ.");
        }

        if (!payload.expiryDate.trim()) {
            throw new Error("Vui lòng nhập ngày hết hạn.");
        }

        if (!payload.cvv.trim()) {
            throw new Error("Vui lòng nhập CVV.");
        }

        const data = readData();

        const student = data.students.find(
            (item) => item.id === payload.studentId
        );

        if (!student) {
            throw new Error("Không tìm thấy học sinh.");
        }

        student.subscription = "premium";
        student.statusTitle = "Account has been upgraded.";

        writeData(data);
        return data;
    },

    async saveProfile(profile: ParentProfile): Promise<ParentDashboardData> {
        await delay();

        if (!profile.fullName.trim()) {
            throw new Error("Tên không được để trống.");
        }

        if (!profile.email.trim()) {
            throw new Error("Email không được để trống.");
        }

        const data = readData();
        data.profile = profile;

        writeData(data);
        return data;
    },

    async changePassword(payload: ChangePasswordPayload): Promise<void> {
        await delay();

        if (payload.currentPassword !== MOCK_PASSWORD) {
            throw new Error("Mật khẩu hiện tại không đúng.");
        }

        if (payload.newPassword.length < 6) {
            throw new Error("Mật khẩu mới phải có ít nhất 6 ký tự.");
        }

        if (payload.newPassword !== payload.confirmPassword) {
            throw new Error("Mật khẩu xác nhận không khớp.");
        }
    },

    async updateNotifications(
        notifications: NotificationSettings
    ): Promise<ParentDashboardData> {
        await delay();

        const data = readData();
        data.notifications = notifications;

        writeData(data);
        return data;
    },

    async resetMockData(): Promise<ParentDashboardData> {
        await delay();

        const data = clone(defaultParentDashboardData);
        writeData(data);

        return data;
    },
};