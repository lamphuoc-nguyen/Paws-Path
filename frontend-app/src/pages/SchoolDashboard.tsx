import { useState } from "react";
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

import type { CourseView, SchoolTab } from "./school/schoolTypes";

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

    const schoolName =
        user?.schoolName || user?.fullName || "FPT University";

    function handleLogout() {
        logout();
        navigate("/login");
    }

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
            {activeTab === "dashboard" && <OverviewPage />}

            {activeTab === "courses" && (
                <CoursesPage
                    courseView={courseView}
                    setCourseView={setCourseView}
                />
            )}

            {activeTab === "teachers" && <TeacherManagementPage />}

            {activeTab === "students" && <StudentManagementPage />}

            {activeTab === "subscription" && <SchoolPlanPaymentPage />}

            {activeTab === "profile" && <SchoolProfilePage />}
        </DashboardLayout>
    );
}