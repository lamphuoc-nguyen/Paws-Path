import type { ParentDashboardData } from "./parentTypes";

export const defaultParentDashboardData: ParentDashboardData = {
    profile: {
        id: "parent-001",
        fullName: "Nguyen Van A",
        email: "parent@pawpaths.com",
        phone: "0123 456 789",
        avatarText: "A",
    },

    students: [
        {
            id: "student-b",
            avatarText: "B",
            name: "Nguyen Van B",
            linkedDate: "12/05/2026",
            subscription: "free",
            statusTitle: "Account needs upgrading",
            role: "Student",
            reportScore: 45,
        },
        {
            id: "student-c",
            avatarText: "C",
            name: "Nguyen Van C",
            linkedDate: "03/02/2026",
            subscription: "premium",
            statusTitle: "Account has been upgraded.",
            role: "Student",
            reportScore: 82,
        },
    ],

    diary: [
        {
            id: "diary-1",
            studentId: "student-b",
            time: "Today 19:24",
            content: "Your child has flown to South America on the 3D map.",
        },
        {
            id: "diary-2",
            studentId: "student-b",
            time: "Today 19:05",
            content: "Bé vừa mở khóa kiến thức về rừng Amazon.",
        },
        {
            id: "diary-3",
            studentId: "student-c",
            time: "Yesterday 20:02",
            content: "Nhận huy hiệu Thám hiểm Châu Phi.",
        },
        {
            id: "diary-4",
            studentId: "student-c",
            time: "2 days ago",
            content:
                "Hoàn thành nhiệm vụ tìm 3 loài động vật quý hiếm tại Châu Phi.",
        },
    ],

    activities: [
        {
            id: "activity-1",
            studentId: "student-c",
            type: "praise",
            text: "Cô giáo Lan vừa gửi lời khen cho bé vì hoàn thành xuất sắc nhiệm vụ Châu Á.",
            time: "2 giờ trước",
        },
        {
            id: "activity-2",
            studentId: "student-b",
            type: "reminder",
            text: "Nhắc nhở: bé chưa hoàn thành nhiệm vụ Khám phá 5 đại dương, hạn 20/07.",
            time: "Hôm qua",
        },
        {
            id: "activity-3",
            studentId: "student-c",
            type: "badge",
            text: "Bé vừa nhận huy hiệu mới: Thám hiểm Châu Phi.",
            time: "2 ngày trước",
        },
    ],

    badges: [
        {
            id: "badge-1",
            label: "Châu Phi",
            unlocked: true,
            tone: "gold",
        },
        {
            id: "badge-2",
            label: "Đại Dương",
            unlocked: true,
            tone: "pink",
        },
        {
            id: "badge-3",
            label: "Chưa mở khóa",
            unlocked: false,
            tone: "locked",
        },
        {
            id: "badge-4",
            label: "Chưa mở khóa",
            unlocked: false,
            tone: "locked",
        },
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
            desc: "Theo dõi tiến trình cơ bản.\nDành cho học sinh và phụ huynh.",
            button: "Upgrade",
        },
    ],

    notifications: {
        dailyActivity: true,
        teacherPraise: true,
        screenTime: true,
    },
};