import type { ParentDashboardData } from "./parentTypes";

export const defaultParentDashboardData: ParentDashboardData = {
    profile: {
        id: "",
        fullName: "",
        email: "",
        phone: "",
        avatarText: "",
    },

    students: [],

    diary: [],

    activities: [],

    badges: [
        { id: "1", label: "First Lesson", unlocked: true, tone: "gold" },
        { id: "2", label: "Quick Learner", unlocked: true, tone: "pink" },
        { id: "3", label: "Perfect Score", unlocked: false, tone: "locked" },
        { id: "4", label: "7-Day Streak", unlocked: false, tone: "locked" },
    ],

    plans: [
        {
            id: "free",
            title: "Free Trial",
            price: "0 đ",
            desc: "Track learning progress\nPerfect for students and parents.",
            button: "Current",
        },
        {
            id: "monthly",
            title: "Premium Monthly",
            price: "149.000 đ",
            period: "/ monthly",
            desc: "AI Report\nExport Reports\nAdvanced Features",
            button: "Upgrade",
            popular: true,
            gradient: true,
        },
        {
            id: "yearly",
            title: "Premium Yearly",
            price: "1.490.000 đ",
            period: "/ yearly",
            desc: "Basic progress tracking.\nPerfect for students and parents.",
            button: "Upgrade",
        },
    ],

    notifications: {
        dailyActivity: false,
        teacherPraise: false,
        screenTime: false,
    },
};