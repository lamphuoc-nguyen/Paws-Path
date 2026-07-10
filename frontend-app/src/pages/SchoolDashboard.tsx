import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    ClipboardList,
    Home,
    Settings,
    UserRoundCog,
    UsersRound,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";
import DashboardSidebar, {
    type SidebarItem,
} from "../components/layout/DashboardSidebar";
import { useAuth } from "../context/AuthContext";

import { schoolService } from "../services/schoolService";

import type {
    ClassCreatePayload,
    CourseView,
    SchoolDashboardData,
    SchoolPaymentPayload,
    SchoolProfile,
    SchoolTab,
    StudentCreatePayload,
    TeacherCreatePayload,
    TeacherStatus,
} from "./school/schoolTypes";

import OverviewPage from "./school/pages/OverviewPage";
import CoursesPage from "./school/pages/CoursesPage";
import TeacherManagementPage from "./school/pages/TeacherManagementPage";
import StudentManagementPage from "./school/pages/StudentManagementPage";
import SchoolPlanPaymentPage from "./school/pages/SchoolPlanPaymentPage";
import SchoolProfilePage from "./school/pages/SchoolProfilePage";

const schoolSidebarItems: SidebarItem<SchoolTab>[] = [
    {
        key: "dashboard",
        label: "Dashboard",
        icon: <Home size={24} className="text-orange-400" />,
    },
    {
        key: "courses",
        label: "Courses",
        icon: <BookOpen size={24} className="text-cyan-300" />,
    },
    {
        key: "teachers",
        label: "Teacher",
        icon: <UserRoundCog size={24} className="text-yellow-300" />,
    },
    {
        key: "students",
        label: "Student",
        icon: <UsersRound size={24} className="text-lime-300" />,
    },
    {
        key: "subscription",
        label: "Subscription",
        icon: <ClipboardList size={24} className="text-blue-300" />,
    },
    {
        key: "profile",
        label: "School Profile",
        icon: <Settings size={24} className="text-emerald-300" />,
    },
];

export default function SchoolDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] =
        useState<SchoolTab>("dashboard");

    const [courseView, setCourseView] =
        useState<CourseView>("list");

    const [dashboard, setDashboard] =
        useState<SchoolDashboardData | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        setLoading(true);

        try {
            const data = await schoolService.getDashboard();
            setDashboard(data);
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        logout();
        navigate("/login");
    }

    async function handleCreateClass(payload: ClassCreatePayload) {
        const data = await schoolService.createClass(payload);
        setDashboard(data);
    }

    async function handleAddTeacher(payload: TeacherCreatePayload) {
        const data = await schoolService.addTeacher(payload);
        setDashboard(data);
    }

    async function handleUpdateTeacherStatus(
        teacherId: string,
        status: TeacherStatus
    ) {
        const data = await schoolService.updateTeacherStatus(
            teacherId,
            status
        );
        setDashboard(data);
    }

    async function handleAddStudent(payload: StudentCreatePayload) {
        const data = await schoolService.addStudent(payload);
        setDashboard(data);
    }

    async function handleConfirmPayment(payload: SchoolPaymentPayload) {
        const data = await schoolService.confirmSchoolPayment(payload);
        setDashboard(data);
    }

    async function handleSaveProfile(profile: SchoolProfile) {
        const data = await schoolService.saveSchoolProfile(profile);
        setDashboard(data);
    }

    async function handleToggleAutoRenewal(value: boolean) {
        const data = await schoolService.toggleAutoRenewal(value);
        setDashboard(data);
    }

    async function handleRemoveAdmin(adminId: string) {
        const data = await schoolService.removeAdmin(adminId);
        setDashboard(data);
    }

    async function handleResetMockData() {
        const data = await schoolService.resetMockData();
        setDashboard(data);
        setActiveTab("dashboard");
        setCourseView("list");
    }

    if (loading || !dashboard) {
        return (
            <div className="flex min-h-screen items-center justify-center text-[28px] font-extrabold text-[#0037B8]">
                Loading school dashboard...
            </div>
        );
    }

    const schoolName =
        dashboard.profile.schoolName ||
        user?.schoolName ||
        user?.fullName ||
        "FPT University";

    return (
        <DashboardLayout
            sidebar={
                <DashboardSidebar<SchoolTab>
                    items={schoolSidebarItems}
                    activeKey={activeTab}
                    onChange={(tab) => {
                        setActiveTab(tab);

                        if (tab === "courses") {
                            setCourseView("list");
                        }
                    }}
                    profileName={schoolName}
                    profileRole="School"
                    avatarText="F"
                    onLogout={handleLogout}
                />
            }
        >
            <div className="mb-4 flex justify-end">
                <button
                    type="button"
                    onClick={handleResetMockData}
                    className="rounded-full border border-[#0037B8] px-5 py-2 text-[14px] font-semibold text-[#0037B8] hover:bg-[#0037B8] hover:text-white"
                >
                    Reset mock data
                </button>
            </div>

            {activeTab === "dashboard" && (
                <OverviewPage stats={dashboard.stats} />
            )}

            {activeTab === "courses" && (
                <CoursesPage
                    courseView={courseView}
                    setCourseView={setCourseView}
                    gradeGroups={dashboard.gradeGroups}
                    teachers={dashboard.teachers}
                    recentClassAccounts={dashboard.recentClassAccounts}
                    onCreateClass={handleCreateClass}
                />
            )}

            {activeTab === "teachers" && (
                <TeacherManagementPage
                    teachers={dashboard.teachers}
                    onAddTeacher={handleAddTeacher}
                    onUpdateTeacherStatus={handleUpdateTeacherStatus}
                />
            )}

            {activeTab === "students" && (
                <StudentManagementPage
                    students={dashboard.students}
                    onAddStudent={handleAddStudent}
                />
            )}

            {activeTab === "subscription" && (
                <SchoolPlanPaymentPage
                    billing={dashboard.billing}
                    onConfirmPayment={handleConfirmPayment}
                />
            )}

            {activeTab === "profile" && (
                <SchoolProfilePage
                    profile={dashboard.profile}
                    billing={dashboard.billing}
                    admins={dashboard.admins}
                    onSaveProfile={handleSaveProfile}
                    onToggleAutoRenewal={handleToggleAutoRenewal}
                    onRemoveAdmin={handleRemoveAdmin}
                />
            )}
        </DashboardLayout>
    );
}