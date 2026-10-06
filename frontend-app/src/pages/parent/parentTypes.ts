export type ParentTab = "children" | "reports" | "subscription" | "profile";

export type SubscriptionView = "plans" | "payment-month" | "payment-year";

export type PlanId = "free" | "monthly" | "yearly";

export type ParentProfile = {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    avatarText: string;
};

export type ParentStudent = {
    id: string;
    avatarText: string;
    name: string;
    username?: string;
    linkedDate: string;
    subscription: "free" | "premium";
    statusTitle: string;
    role: "Student";
    /** Level and XP from the game; null when it could not be loaded. */
    progress: ChildProgress | null;
};

/** `nextLevelXp` is null at the top level (the backend sends -1 there). */
export type ChildProgress = {
    level: number;
    totalXp: number;
    levelStartXp: number;
    nextLevelXp: number | null;
};

export type DiaryItem = {
    id: string;
    studentId: string;
    time: string;
    content: string;
};

export type SchoolActivity = {
    id: string;
    studentId: string;
    type: "praise" | "reminder" | "badge";
    text: string;
    time: string;
};

export type BadgeItem = {
    id: string;
    label: string;
    unlocked: boolean;
    tone: "gold" | "pink" | "locked";
};

export type Plan = {
    id: PlanId;
    title: string;
    price: string;
    period?: string;
    desc: string;
    button: string;
    popular?: boolean;
    gradient?: boolean;
};

export type NotificationSettings = {
    dailyActivity: boolean;
    teacherPraise: boolean;
    screenTime: boolean;
};

export type ParentDashboardData = {
    profile: ParentProfile;
    students: ParentStudent[];
    diary: DiaryItem[];
    activities: SchoolActivity[];
    badges: BadgeItem[];
    plans: Plan[];
    notifications: NotificationSettings;
};

/** Starts a VNPay checkout; card details are entered on VNPay's page, never here. */
export type PaymentPayload = {
    studentId: string;
    planId: Exclude<PlanId, "free">;
};

export type ChangePasswordPayload = {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
};