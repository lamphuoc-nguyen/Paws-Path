import apiClient from "./apiClient";
import { authService } from "./authService";
import { defaultParentDashboardData } from "../pages/parent/parentMockData";
import type {
    ChangePasswordPayload,
    ChildProgress,
    NotificationSettings,
    ParentDashboardData,
    ParentProfile,
    PaymentPayload,
    ParentStudent,
} from "../pages/parent/parentTypes";

const STORAGE_KEY = "pawpaths_parent_dashboard_mock_v3";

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

type ProgressResponse = {
    currentLevel: number;
    totalXp: number;
    xpRequiredForCurrentLevel: number;
    xpRequiredForNextLevel: number;
};

/** A linked child's level and XP (GET /users/students/{id}/progress), or null if unavailable. */
async function fetchChildProgress(studentId: string): Promise<ChildProgress | null> {
    try {
        const res = await apiClient.get<{ data: ProgressResponse }>(`/users/students/${studentId}/progress`);
        const p = res.data?.data;
        if (!p) return null;
        return {
            level: p.currentLevel,
            totalXp: p.totalXp,
            levelStartXp: p.xpRequiredForCurrentLevel,
            nextLevelXp: p.xpRequiredForNextLevel < 0 ? null : p.xpRequiredForNextLevel,
        };
    } catch {
        return null;
    }
}

export const parentService = {
    async getDashboard(): Promise<ParentDashboardData> {
        const mockData = readData();

        try {
            const [profileRes, studentsRes, plansRes] = await Promise.all([
                apiClient.get("/users/me"),
                apiClient.get("/users/students"),
                apiClient.get("/subscriptions/plans").catch(() => ({ data: { data: [] } })),
            ]);

            const profile = profileRes.data?.data;
            const students = studentsRes.data?.data || [];
            const plans = plansRes.data?.data || [];

            const mappedProfile: ParentProfile = {
                id: profile.id || mockData.profile.id,
                fullName: profile.fullName || mockData.profile.fullName,
                email: profile.email || mockData.profile.email,
                phone: profile.phone || mockData.profile.phone,
                avatarText: profile.fullName ? profile.fullName.charAt(0).toUpperCase() : mockData.profile.avatarText,
            };

            // Each child's level and XP; one failing child shows "not available" instead of failing the page.
            const progressById = new Map<string, ChildProgress | null>(
                await Promise.all(
                    students.map(async (s: { id: string }): Promise<[string, ChildProgress | null]> => [
                        s.id,
                        await fetchChildProgress(s.id),
                    ])
                )
            );

            const mappedStudents: ParentStudent[] = students.map((s: any) => {
                const existingMockStudent = mockData.students.find((ms) => ms.id === s.id);

                const isFree = !s.subscriptionCode || s.subscriptionCode === "FREE";

                return {
                    id: s.id,
                    avatarText: s.fullName ? s.fullName.charAt(0).toUpperCase() : "S",
                    name: s.fullName || s.username,
                    username: s.username,
                    linkedDate: existingMockStudent?.linkedDate || "N/A",
                    subscription: isFree ? "free" : "premium",
                    statusTitle: isFree ? "Account needs upgrading" : "Premium Plan Active",
                    role: "Student",
                    progress: progressById.get(s.id) ?? null,
                };
            });

            let mappedPlans = mockData.plans;
            if (plans.length > 0) {
                mappedPlans = plans.map((p: any) => {
                    let planId = "free";
                    let period = undefined;
                    let isPopular = false;
                    let isGradient = false;

                    if (p.code === "PREMIUM_MONTHLY") { planId = "monthly"; period = "/tháng"; isGradient = true; }
                    if (p.code === "PREMIUM_YEARLY") { planId = "yearly"; period = "/năm"; isPopular = true; isGradient = true; }

                    return {
                        id: planId,
                        title: p.name,
                        price: p.price == 0 ? "Free" : p.price.toLocaleString("vi-VN") + "đ",
                        period: period,
                        desc: p.description || "",
                        button: p.price == 0 ? "Start Now" : "Upgrade Now",
                        popular: isPopular,
                        gradient: isGradient
                    };
                });
            }

            const dashboardData: ParentDashboardData = {
                profile: mappedProfile,
                students: mappedStudents,
                diary: mockData.diary,
                activities: mockData.activities,
                badges: mockData.badges,
                plans: mappedPlans,
                notifications: mockData.notifications,
            };
            
            // Write back merged students to mockData so that offline operations work
            const updatedMockData = {
                ...mockData,
                students: dashboardData.students
            };
            writeData(updatedMockData);

            return dashboardData;
        } catch (error) {
            console.error("Failed to fetch dashboard data from API, using mock.", error);
            return mockData;
        }
    },

    async linkStudent(username: string, verificationCode: string): Promise<ParentDashboardData> {
        if (!username.trim() || !verificationCode.trim()) {
            throw new Error("Please enter both username and verification code.");
        }
        await apiClient.post("/users/links", { username, verificationCode });
        return this.getDashboard();
    },

    async createStudent(fullName: string, birthYear: number, username?: string): Promise<ParentDashboardData> {
        if (!fullName.trim() || !birthYear) {
            throw new Error("Please enter both full name and birth year.");
        }
        await apiClient.post("/users/students", { fullName, birthYear, username });
        return this.getDashboard();
    },

    async unlinkStudent(studentId: string): Promise<ParentDashboardData> {
        // Fallback to mock since API does not support unlink yet
        await delay();
        const data = readData();

        data.students = data.students.filter((student) => student.id !== studentId);
        data.diary = data.diary.filter((item) => item.studentId !== studentId);
        data.activities = data.activities.filter(
            (item) => item.studentId !== studentId
        );

        writeData(data);
        return this.getDashboard(); // Get latest from backend too
    },

    /**
     * Creates a VNPay checkout and sends the browser to VNPay. The plan is activated by the
     * backend when VNPay confirms the payment; the result is shown on /payment/result.
     */
    async startCheckout(payload: PaymentPayload): Promise<void> {
        const response = await apiClient.post("/payments/vnpay/parent-checkout", {
            studentId: payload.studentId,
            planId: payload.planId,
        });
        const paymentUrl: string | undefined = response.data?.data?.paymentUrl;
        if (!paymentUrl) {
            throw new Error("No payment URL returned.");
        }
        window.location.assign(paymentUrl);
    },

    async saveProfile(profile: ParentProfile): Promise<ParentDashboardData> {
        await delay();

        if (!profile.fullName.trim()) {
            throw new Error("Name cannot be empty.");
        }

        if (!profile.email.trim()) {
            throw new Error("Email cannot be empty.");
        }

        const data = readData();
        data.profile = profile;

        writeData(data);
        return this.getDashboard();
    },

    async changePassword(payload: ChangePasswordPayload): Promise<void> {
        if (payload.newPassword !== payload.confirmPassword) {
            throw new Error("Confirm password does not match.");
        }

        const response = await apiClient.put("/users/me/password", {
            currentPassword: payload.currentPassword,
            newPassword: payload.newPassword,
        });

        // New access token in the body; the new refresh token arrives as the httpOnly cookie
        const accessToken: string | undefined = response.data?.data?.accessToken;
        if (accessToken) {
            authService.storeAccessToken(accessToken);
        }
    },

    async updateNotifications(
        notifications: NotificationSettings
    ): Promise<ParentDashboardData> {
        await delay();

        const data = readData();
        data.notifications = notifications;

        writeData(data);
        return this.getDashboard();
    },

    async resetMockData(): Promise<ParentDashboardData> {
        await delay();

        const data = clone(defaultParentDashboardData);
        writeData(data);

        return this.getDashboard();
    },
};