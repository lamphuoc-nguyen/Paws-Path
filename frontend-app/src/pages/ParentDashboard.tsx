import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, CreditCard, UserRound, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ErrorState, Skeleton } from "../components/ui/States";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import AppShell from "../layouts/AppShell";
import type { ShellNavItem } from "../layouts/AppShell";

import ChildrenPage from "./parent/pages/ChildrenPage";
import ReportsPage from "./parent/pages/ReportsPage";
import SubscriptionPage from "./parent/pages/SubscriptionPage";
import ProfilePage from "./parent/pages/ProfilePage";

import { parentService } from "../services/parentService";

import type {
    ChangePasswordPayload,
    NotificationSettings,
    ParentDashboardData,
    ParentProfile,
    ParentTab,
    PaymentPayload,
    PlanId,
    SubscriptionView,
} from "./parent/parentTypes";

const TAB_KEYS: ParentTab[] = ["children", "reports", "subscription", "profile"];

export default function ParentDashboard() {
    const { t } = useTranslation("parent");
    const { t: tc } = useTranslation();
    const toast = useToast();
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [activeTab, setActiveTab] = useState<ParentTab>("children");
    const [subscriptionView, setSubscriptionView] = useState<SubscriptionView>("plans");
    const [selectedStudentId, setSelectedStudentId] = useState("");
    const [selectedPlanId, setSelectedPlanId] = useState<Exclude<PlanId, "free">>("monthly");

    const [dashboard, setDashboard] = useState<ParentDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setFailed(false);
        try {
            setDashboard(await parentService.getDashboard());
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        parentService
            .getDashboard()
            .then((data) => !cancelled && setDashboard(data))
            .catch(() => !cancelled && setFailed(true))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, []);

    const selectedStudent = useMemo(
        () => dashboard?.students.find((s) => s.id === selectedStudentId) ?? dashboard?.students[0],
        [dashboard, selectedStudentId]
    );

    const selectedPlan = useMemo(
        () => dashboard?.plans.find((plan) => plan.id === selectedPlanId),
        [dashboard, selectedPlanId]
    );

    function changeTab(tab: ParentTab) {
        setActiveTab(tab);
        if (tab === "subscription") setSubscriptionView("plans");
        window.scrollTo({ top: 0 });
    }

    function openSubscription(studentId: string, planId: Exclude<PlanId, "free"> = "monthly") {
        setSelectedStudentId(studentId);
        setSelectedPlanId(planId);
        changeTab("subscription");
    }

    function openReport(studentId: string) {
        setSelectedStudentId(studentId);
        changeTab("reports");
    }

    async function handleLinkStudent(username: string, inviteCode: string) {
        setDashboard(await parentService.linkStudent(username, inviteCode));
    }

    async function handleCreateStudent(fullName: string, birthYear: number, username?: string) {
        setDashboard(await parentService.createStudent(fullName, birthYear, username));
    }

    async function handleUnlinkStudent(studentId: string) {
        setDashboard(await parentService.unlinkStudent(studentId));
    }

    function handleStartPayment(studentId: string, planId: Exclude<PlanId, "free">) {
        setSelectedStudentId(studentId);
        setSelectedPlanId(planId);
        setSubscriptionView(planId === "yearly" ? "payment-year" : "payment-month");
        window.scrollTo({ top: 0 });
    }

    async function handleConfirmPayment(payload: PaymentPayload) {
        const data = await parentService.purchasePlan(payload);
        setDashboard(data);
        setSubscriptionView(payload.planId === "yearly" ? "success-year" : "success-month");
        toast.success(t("subscription.pay.successToast"));
        window.scrollTo({ top: 0 });
    }

    async function handleSaveProfile(profile: ParentProfile) {
        setDashboard(await parentService.saveProfile(profile));
    }

    async function handleChangePassword(payload: ChangePasswordPayload) {
        await parentService.changePassword(payload);
    }

    async function handleUpdateNotifications(notifications: NotificationSettings) {
        setDashboard(await parentService.updateNotifications(notifications));
    }

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const icons: Record<ParentTab, ShellNavItem["icon"]> = {
        children: <Users />,
        reports: <BarChart3 />,
        subscription: <CreditCard />,
        profile: <UserRound />,
    };
    const items: ShellNavItem[] = TAB_KEYS.map((key) => ({
        key,
        label: t(`tabs.${key}`),
        icon: icons[key],
    }));

    let content;
    if (loading && !dashboard) {
        content = (
            <div role="status" aria-live="polite">
                <span className="sr-only">{t("state.loading")}</span>
                <Skeleton className="mb-6 h-10 w-2/3 max-w-md" />
                <div className="grid gap-4 lg:grid-cols-2">
                    <Skeleton className="h-52 rounded-3xl" />
                    <Skeleton className="h-52 rounded-3xl" />
                </div>
            </div>
        );
    } else if (!dashboard) {
        content = (
            <ErrorState
                message={failed ? t("state.loadError") : tc("errors.load")}
                onRetry={() => void loadDashboard()}
            />
        );
    } else {
        content = (
            <>
                {activeTab === "children" && (
                    <ChildrenPage
                        parentName={dashboard.profile.fullName}
                        students={dashboard.students}
                        onUpgrade={openSubscription}
                        onViewReport={openReport}
                        onLinkStudent={handleLinkStudent}
                        onCreateStudent={handleCreateStudent}
                    />
                )}

                {activeTab === "reports" && (
                    <ReportsPage
                        students={dashboard.students}
                        student={selectedStudent}
                        diary={dashboard.diary}
                        activities={dashboard.activities}
                        badges={dashboard.badges}
                        onSelectStudent={setSelectedStudentId}
                        onUpgrade={openSubscription}
                        onGoToChildren={() => changeTab("children")}
                    />
                )}

                {activeTab === "subscription" && (
                    <SubscriptionPage
                        view={subscriptionView}
                        students={dashboard.students}
                        plans={dashboard.plans}
                        selectedStudent={selectedStudent}
                        selectedPlan={selectedPlan}
                        selectedPlanId={selectedPlanId}
                        setView={setSubscriptionView}
                        onSelectStudent={setSelectedStudentId}
                        onStartPayment={handleStartPayment}
                        onConfirmPayment={handleConfirmPayment}
                        onGoToChildren={() => changeTab("children")}
                    />
                )}

                {activeTab === "profile" && (
                    <ProfilePage
                        profile={dashboard.profile}
                        students={dashboard.students}
                        notifications={dashboard.notifications}
                        onSaveProfile={handleSaveProfile}
                        onChangePassword={handleChangePassword}
                        onUpdateNotifications={handleUpdateNotifications}
                        onUnlinkStudent={handleUnlinkStudent}
                    />
                )}
            </>
        );
    }

    return (
        <AppShell
            items={items}
            activeKey={activeTab}
            onSelect={(key) => changeTab(key as ParentTab)}
            profileName={dashboard?.profile.fullName ?? ""}
            profileRole={t("role")}
            onLogout={handleLogout}
            title={t(`tabs.${activeTab}`)}
        >
            {content}
        </AppShell>
    );
}
