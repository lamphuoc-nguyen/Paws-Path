import { useEffect, useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";

import SiteFooter from "../components/layout/SiteFooter";

import ParentDashboardHeader from "./parent/components/ParentDashboardHeader";
import ParentTabs from "./parent/components/ParentTabs";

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

export default function ParentDashboard() {
    const [activeTab, setActiveTab] = useState<ParentTab>("children");
    const [subscriptionView, setSubscriptionView] =
        useState<SubscriptionView>("plans");

    const [selectedStudentId, setSelectedStudentId] =
        useState<string>("student-b");

    const [selectedPlanId, setSelectedPlanId] =
        useState<Exclude<PlanId, "free">>("monthly");

    const [dashboard, setDashboard] =
        useState<ParentDashboardData | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        setLoading(true);

        try {
            const data = await parentService.getDashboard();
            setDashboard(data);

            if (data.students.length > 0 && !data.students.find(s => s.id === selectedStudentId)) {
                setSelectedStudentId(data.students[0].id);
            }
        } finally {
            setLoading(false);
        }
    }

    const selectedStudent = useMemo(() => {
        return dashboard?.students.find(
            (student) => student.id === selectedStudentId
        );
    }, [dashboard, selectedStudentId]);

    const selectedPlan = useMemo(() => {
        return dashboard?.plans.find((plan) => plan.id === selectedPlanId);
    }, [dashboard, selectedPlanId]);

    function openSubscription(studentId: string, planId: Exclude<PlanId, "free"> = "monthly") {
        setSelectedStudentId(studentId);
        setSelectedPlanId(planId);
        setActiveTab("subscription");
        setSubscriptionView("plans");
    }

    function openReport(studentId: string) {
        setSelectedStudentId(studentId);
        setActiveTab("reports");
    }

    async function handleLinkStudent(username: string, inviteCode: string) {
        const data = await parentService.linkStudent(username, inviteCode);
        setDashboard(data);
        if (data.students.length > 0 && !data.students.find(s => s.id === selectedStudentId)) {
            setSelectedStudentId(data.students[data.students.length - 1].id);
        }
    }

    async function handleCreateStudent(fullName: string, birthYear: number, username?: string) {
        const data = await parentService.createStudent(fullName, birthYear, username);
        setDashboard(data);
        if (data.students.length > 0 && !data.students.find(s => s.id === selectedStudentId)) {
            setSelectedStudentId(data.students[data.students.length - 1].id);
        }
    }

    async function handleUnlinkStudent(studentId: string) {
        const data = await parentService.unlinkStudent(studentId);
        setDashboard(data);

        if (studentId === selectedStudentId) {
            setSelectedStudentId(data.students[0]?.id ?? "");
        }
    }

    function handleStartPayment(
        studentId: string,
        planId: Exclude<PlanId, "free">
    ) {
        setSelectedStudentId(studentId);
        setSelectedPlanId(planId);
        setSubscriptionView(planId === "yearly" ? "payment-year" : "payment-month");
    }

    async function handleConfirmPayment(payload: PaymentPayload) {
        const data = await parentService.purchasePlan(payload);
        setDashboard(data);

        setSubscriptionView(
            payload.planId === "yearly" ? "success-year" : "success-month"
        );
    }

    async function handleSaveProfile(profile: ParentProfile) {
        const data = await parentService.saveProfile(profile);
        setDashboard(data);
    }

    async function handleChangePassword(payload: ChangePasswordPayload) {
        await parentService.changePassword(payload);
    }

    async function handleUpdateNotifications(
        notifications: NotificationSettings
    ) {
        const data = await parentService.updateNotifications(notifications);
        setDashboard(data);
    }

    if (loading || !dashboard) {
        return (
            <div className="flex min-h-screen items-center justify-center text-[28px] font-extrabold text-[#002DAC]">
                Loading parent dashboard...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-[#061C5F]">
            <ParentDashboardHeader
                fullName={dashboard.profile.fullName}
                avatarText={dashboard.profile.avatarText}
            />

            <main className="mx-auto w-full max-w-[1440px] px-8 pb-12">
                {activeTab === "subscription" && subscriptionView !== "plans" && (
                    <button
                        type="button"
                        onClick={() => setSubscriptionView("plans")}
                        className="mt-10 flex items-center gap-3 text-[20px] font-medium text-black"
                    >
                        <ChevronLeft size={42} fill="black" strokeWidth={0} />
                        Back
                    </button>
                )}

                <h1 className="mt-10 text-center text-[40px] font-extrabold text-[#002DAC]">
                    Welcome , {dashboard.profile.fullName}
                </h1>

                <ParentTabs
                    activeTab={activeTab}
                    onChange={(tab) => {
                        setActiveTab(tab);

                        if (tab === "subscription") {
                            setSubscriptionView("plans");
                        }
                    }}
                />

                {activeTab === "children" && (
                    <ChildrenPage
                        students={dashboard.students}
                        onUpgrade={openSubscription}
                        onViewReport={openReport}
                        onLinkStudent={handleLinkStudent}
                        onCreateStudent={handleCreateStudent}
                    />
                )}

                {activeTab === "reports" && (
                    <ReportsPage
                        student={selectedStudent ?? dashboard.students[0]}
                        diary={dashboard.diary}
                        activities={dashboard.activities}
                        badges={dashboard.badges}
                        onUpgrade={openSubscription}
                    />
                )}

                {activeTab === "subscription" && (
                    <SubscriptionPage
                        view={subscriptionView}
                        students={dashboard.students}
                        plans={dashboard.plans}
                        selectedStudent={selectedStudent ?? dashboard.students[0]}
                        selectedPlan={selectedPlan}
                        selectedPlanId={selectedPlanId}
                        setView={setSubscriptionView}
                        onStartPayment={handleStartPayment}
                        onConfirmPayment={handleConfirmPayment}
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
            </main>

            <SiteFooter variant="simple" />
        </div>
    );
}