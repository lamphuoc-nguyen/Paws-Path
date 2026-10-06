import { useRef, useState } from "react";
import { ArrowLeft, Check, CreditCard, Crown, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import { EmptyState } from "../../../components/ui/States";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { useToast } from "../../../components/ui/Toast";
import { Avatar } from "../components/ParentUI";
import type { ParentStudent, PaymentPayload, Plan, PlanId, SubscriptionView } from "../parentTypes";
import { formatMoney, parsePrice } from "../parentUtils";

type PaidPlanId = Exclude<PlanId, "free">;

type SubscriptionPageProps = {
    view: SubscriptionView;
    students: ParentStudent[];
    plans: Plan[];
    selectedStudent?: ParentStudent;
    selectedPlan?: Plan;
    selectedPlanId: PaidPlanId;
    setView: (view: SubscriptionView) => void;
    onSelectStudent: (studentId: string) => void;
    onStartPayment: (studentId: string, planId: PaidPlanId) => void;
    onConfirmPayment: (payload: PaymentPayload) => Promise<void>;
    onGoToChildren: () => void;
};

export default function SubscriptionPage(props: SubscriptionPageProps) {
    const { t } = useTranslation("parent");
    const { view, students, selectedStudent, selectedPlan, selectedPlanId, setView } = props;

    if (students.length === 0 || !selectedStudent) {
        return (
            <>
                <PageHeader title={t("subscription.title")} subtitle={t("subscription.subtitle")} />
                <EmptyState
                    title={t("subscription.emptyTitle")}
                    description={t("subscription.emptyDescription")}
                    action={<Button onClick={props.onGoToChildren}>{t("subscription.emptyAction")}</Button>}
                />
            </>
        );
    }

    if (view === "payment-month" || view === "payment-year") {
        return (
            <PaymentView
                student={selectedStudent}
                plan={selectedPlan}
                planId={selectedPlanId}
                onConfirmPayment={props.onConfirmPayment}
                onBack={() => setView("plans")}
            />
        );
    }

    return (
        <PlansView
            students={students}
            plans={props.plans}
            student={selectedStudent}
            onSelectStudent={props.onSelectStudent}
            onStartPayment={props.onStartPayment}
        />
    );
}

/* ---------------- Plans ---------------- */

function PlansView({
    students,
    plans,
    student,
    onSelectStudent,
    onStartPayment,
}: {
    students: ParentStudent[];
    plans: Plan[];
    student: ParentStudent;
    onSelectStudent: (id: string) => void;
    onStartPayment: (studentId: string, planId: PaidPlanId) => void;
}) {
    const { t, i18n } = useTranslation("parent");
    const premium = student.subscription === "premium";

    return (
        <>
            <PageHeader title={t("subscription.title")} subtitle={t("subscription.subtitle")} />

            <Card className="mb-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                        <Avatar label={student.avatarText} premium={premium} size="lg" />
                        <div className="min-w-0">
                            <p className="break-words text-lg font-extrabold text-ink">{student.name}</p>
                            <p className="text-sm font-semibold text-muted">
                                {premium ? t("subscription.upgraded") : t("subscription.needsUpgrade")}
                            </p>
                        </div>
                    </div>
                    {students.length > 1 && (
                        <Field
                            as="select"
                            label={t("subscription.forChild")}
                            value={student.id}
                            onChange={(e) => onSelectStudent(e.target.value)}
                            className="sm:w-64"
                        >
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </Field>
                    )}
                </div>
                {premium && (
                    <p className="mt-4 rounded-2xl bg-accent/40 px-4 py-3 text-sm font-semibold text-ink">
                        {t("subscription.alreadyPremiumHint", { name: student.name })}
                    </p>
                )}
            </Card>

            <ul aria-label={t("subscription.plansLabel")} className="grid gap-5 md:grid-cols-3">
                {plans.map((plan) => {
                    const free = plan.id === "free";
                    const featured = plan.id === "yearly";
                    const key = `subscription.plans.${plan.id}`;
                    const planName = t(`${key}.name`, { defaultValue: plan.title });
                    const features = t(`${key}.features`, { returnObjects: true, defaultValue: [] }) as string[];
                    const amount = parsePrice(plan.price);

                    return (
                        <li
                            key={plan.id}
                            className={`relative flex min-w-0 flex-col rounded-3xl p-6 shadow-sm ${
                                featured
                                    ? "border-2 border-brand bg-ink text-white"
                                    : "border border-slate-200/70 bg-white text-ink"
                            }`}
                        >
                            {featured && (
                                <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-ink">
                                    {t("subscription.popular")}
                                </span>
                            )}
                            <h2 className="text-lg font-extrabold">{planName}</h2>
                            <p className={`mt-1 text-sm ${featured ? "text-white/80" : "text-muted"}`}>
                                {t(`${key}.description`, { defaultValue: "" })}
                            </p>
                            <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5">
                                <span className="text-3xl font-extrabold">
                                    {free ? formatMoney(0, i18n.language) : formatMoney(amount, i18n.language)}
                                </span>
                                {!free && (
                                    <span className={`text-sm ${featured ? "text-white/80" : "text-muted"}`}>
                                        {t("subscription.perPeriod", { period: t(`${key}.period`) })}
                                    </span>
                                )}
                            </p>
                            <ul className="mt-5 flex-1 space-y-2.5">
                                {features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                                        <Check
                                            className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-accent" : "text-brand"}`}
                                            aria-hidden="true"
                                        />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-6">
                                {free ? (
                                    <p
                                        className={`flex min-h-[44px] items-center justify-center rounded-xl text-sm font-bold ${
                                            premium ? "bg-surface text-muted" : "bg-brand/10 text-brand"
                                        }`}
                                    >
                                        {premium ? t("subscription.freeActive") : t("subscription.currentPlan")}
                                    </p>
                                ) : (
                                    <Button
                                        variant={featured ? "accent" : "primary"}
                                        disabled={premium}
                                        onClick={() => onStartPayment(student.id, plan.id as PaidPlanId)}
                                        className="w-full"
                                    >
                                        <Crown className="h-4 w-4" aria-hidden="true" />
                                        {premium ? t("subscription.alreadyPremium") : t("subscription.choose", { plan: planName })}
                                    </Button>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

/* ---------------- Payment ---------------- */

function PaymentView({
    student,
    plan,
    planId,
    onConfirmPayment,
    onBack,
}: {
    student: ParentStudent;
    plan?: Plan;
    planId: PaidPlanId;
    onConfirmPayment: (payload: PaymentPayload) => Promise<void>;
    onBack: () => void;
}) {
    const { t, i18n } = useTranslation("parent");
    const toast = useToast();
    const inFlight = useRef(false);
    const [redirecting, setRedirecting] = useState(false);

    const yearly = planId === "yearly";
    const planName = t(`subscription.plans.${planId}.name`);
    const price = formatMoney(parsePrice(plan?.price) || (yearly ? 1490000 : 149000), i18n.language);

    async function handlePay() {
        if (inFlight.current) return;
        inFlight.current = true;
        setRedirecting(true);
        try {
            // Navigates away to VNPay on success, so the button stays in its loading state
            await onConfirmPayment({ studentId: student.id, planId });
        } catch {
            toast.error(t("subscription.pay.failed"));
            setRedirecting(false);
            inFlight.current = false;
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={onBack}
                className="mb-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-sm font-bold text-brand hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t("subscription.pay.back")}
            </button>
            <PageHeader title={t("subscription.pay.title")} subtitle={t("subscription.pay.subtitle", { name: student.name })} />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
                <Card>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                        <CreditCard className="h-5 w-5 text-brand" aria-hidden="true" />
                        {t("subscription.pay.vnpayTitle")}
                    </h2>
                    <p className="mt-3 text-base text-ink">{t("subscription.pay.vnpayDesc")}</p>
                    <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("subscription.pay.secure")}
                    </p>
                </Card>

                <Card as="div" className="!bg-ink text-white">
                    <h2 className="text-lg font-extrabold">{t("subscription.pay.summary")}</h2>
                    <dl className="mt-5 space-y-3 text-sm">
                        <SummaryRow label={t("subscription.pay.package")} value={planName} />
                        <SummaryRow label={t("subscription.pay.enableFor")} value={student.name} />
                        <SummaryRow
                            label={t("subscription.pay.cycle")}
                            value={yearly ? t("subscription.pay.cycleYearly") : t("subscription.pay.cycleMonthly")}
                        />
                        <SummaryRow label={t("subscription.pay.price")} value={price} />
                        <SummaryRow label={t("subscription.pay.vat")} value={formatMoney(0, i18n.language)} />
                        <div className="border-t border-white/20 pt-3">
                            <SummaryRow label={t("subscription.pay.total")} value={price} bold />
                        </div>
                    </dl>
                    <Button type="button" variant="accent" loading={redirecting} onClick={handlePay} className="mt-6 w-full">
                        {redirecting ? t("subscription.pay.processing") : t("subscription.pay.confirm")}
                    </Button>
                </Card>
            </div>
        </>
    );
}

function SummaryRow({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
    return (
        <div className="flex items-baseline justify-between gap-4">
            <dt className="text-white/80">{label}</dt>
            <dd className={`min-w-0 break-words text-right ${bold ? "text-xl font-extrabold text-accent" : "font-semibold"}`}>
                {value}
            </dd>
        </div>
    );
}
