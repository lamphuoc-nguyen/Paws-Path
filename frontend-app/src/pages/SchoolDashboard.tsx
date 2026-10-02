import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ClipboardList, Home, Settings, UserRoundCog, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";

import AppShell from "../layouts/AppShell";
import type { ShellNavItem } from "../layouts/AppShell";
import { ErrorState, LoadingState } from "../components/ui/States";
import { useAuth } from "../context/AuthContext";
import { schoolAdminService } from "../services/schoolAdminService";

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

const TAB_ICONS: Record<SchoolTab, ShellNavItem["icon"]> = {
    dashboard: <Home />,
    courses: <BookOpen />,
    teachers: <UserRoundCog />,
    students: <UsersRound />,
    subscription: <ClipboardList />,
    profile: <Settings />,
};
const TAB_ORDER: SchoolTab[] = ["dashboard", "courses", "teachers", "students", "subscription", "profile"];

export default function SchoolDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { t } = useTranslation("school");

    const [activeTab, setActiveTab] = useState<SchoolTab>("dashboard");
    const [courseView, setCourseView] = useState<CourseView>("list");
    const [dashboard, setDashboard] = useState<SchoolDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setFailed(false);
        try {
            setDashboard(await schoolAdminService.getDashboard());
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadDashboard();
    }, [loadDashboard]);

    function handleLogout() {
        logout();
        navigate("/login");
    }

    function openTab(tab: SchoolTab, view: CourseView = "list") {
        setActiveTab(tab);
        if (tab === "courses") setCourseView(view);
        window.scrollTo({ top: 0 });
    }

    // The backend returns the whole dashboard after each mutation. Errors propagate to the page, which toasts them.
    async function handleCreateClass(payload: ClassCreatePayload) {
        setDashboard(await schoolAdminService.createClass(payload));
    }

    async function handleAddTeacher(payload: TeacherCreatePayload) {
        setDashboard(await schoolAdminService.addTeacher(payload));
    }

    async function handleUpdateTeacherStatus(teacherId: string, status: TeacherStatus) {
        setDashboard(await schoolAdminService.updateTeacherStatus(teacherId, status));
    }

    async function handleAddStudent(payload: StudentCreatePayload) {
        const response = await schoolAdminService.addStudent(payload);
        setDashboard(response.dashboard);
        return response;
    }

    async function handleConfirmPayment(payload: SchoolPaymentPayload) {
        setDashboard(await schoolAdminService.confirmSchoolPayment(payload));
    }

    async function handleSaveProfile(profile: SchoolProfile) {
        setDashboard(await schoolAdminService.saveSchoolProfile(profile));
    }

    async function handleToggleAutoRenewal(value: boolean) {
        setDashboard(await schoolAdminService.toggleAutoRenewal(value));
    }

    async function handleRemoveAdmin(adminId: string) {
        setDashboard(await schoolAdminService.removeAdmin(adminId));
    }

    const items: ShellNavItem[] = TAB_ORDER.map((key) => ({ key, label: t(`nav.${key}`), icon: TAB_ICONS[key] }));

    const schoolName = dashboard?.profile.schoolName || user?.schoolName || user?.fullName || t("shell.fallbackName");

    let content;
    if (loading && !dashboard) {
        content = <LoadingState label={t("dashboard.loading")} />;
    } else if (!dashboard) {
        content = (
            <ErrorState
                message={failed ? t("dashboard.loadError") : undefined}
                onRetry={() => void loadDashboard()}
                className="mx-auto mt-10 max-w-xl"
            />
        );
    } else {
        content = (
            <>
                {activeTab === "dashboard" && (
                    <OverviewPage
                        stats={dashboard.stats}
                        billing={dashboard.billing}
                        onAddStudents={() => openTab("students")}
                        onCreateClass={() => openTab("courses", "create-step-1")}
                    />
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
                        gradeGroups={dashboard.gradeGroups}
                        onAddStudent={handleAddStudent}
                    />
                )}

                {activeTab === "subscription" && (
                    <SchoolPlanPaymentPage billing={dashboard.billing} onConfirmPayment={handleConfirmPayment} />
                )}

                {activeTab === "profile" && (
                    <SchoolProfilePage
                        profile={dashboard.profile}
                        billing={dashboard.billing}
                        admins={dashboard.admins}
                        onSaveProfile={handleSaveProfile}
                        onToggleAutoRenewal={handleToggleAutoRenewal}
                        onRemoveAdmin={handleRemoveAdmin}
                        onViewBilling={() => openTab("subscription")}
                    />
                )}
            </>
        );
    }

    return (
        <AppShell
            items={items}
            activeKey={activeTab}
            onSelect={(key) => openTab(key as SchoolTab)}
            profileName={schoolName}
            profileRole={t("shell.role")}
            onLogout={handleLogout}
            title={t(`nav.${activeTab}`)}
        >
            {content}
        </AppShell>
    );
}
