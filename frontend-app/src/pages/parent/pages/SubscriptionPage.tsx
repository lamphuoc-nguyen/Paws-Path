import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Check, CheckCircle2, Crown, Lock } from "lucide-react";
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

    if (view === "success-month" || view === "success-year") {
        return (
            <SuccessView
                student={selectedStudent}
                plan={selectedPlan}
                planId={selectedPlanId}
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

type PayErrors = Partial<Record<"card" | "expiry" | "cvv" | "name" | "email", string>>;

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

    const [cardNumber, setCardNumber] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [cvv, setCvv] = useState("");
    const [cardholderName, setCardholderName] = useState("");
    const [invoiceEmail, setInvoiceEmail] = useState("");
    const [errors, setErrors] = useState<PayErrors>({});
    const [submitting, setSubmitting] = useState(false);

    const yearly = planId === "yearly";
    const planKey = `subscription.plans.${planId}`;
    const planName = t(`${planKey}.name`);
    const price = formatMoney(parsePrice(plan?.price) || (yearly ? 1490000 : 149000), i18n.language);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (inFlight.current) return;

        const next: PayErrors = {};
        const digits = cardNumber.replace(/\s/g, "");
        if (!/^\d{13,19}$/.test(digits)) next.card = t("subscription.pay.errorCard");
        if (!/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/.test(expiryDate.trim())) next.expiry = t("subscription.pay.errorExpiry");
        if (!/^\d{3,4}$/.test(cvv)) next.cvv = t("subscription.pay.errorCvv");
        if (!cardholderName.trim()) next.name = t("subscription.pay.errorName");
        if (!/^\S+@\S+\.\S+$/.test(invoiceEmail.trim())) next.email = t("subscription.pay.errorEmail");
        setErrors(next);
        if (Object.keys(next).length > 0) return;

        inFlight.current = true;
        setSubmitting(true);
        try {
            await onConfirmPayment({
                studentId: student.id,
                planId,
                cardNumber,
                expiryDate,
                cvv,
                cardholderName,
                invoiceEmail,
            });
        } catch {
            toast.error(t("subscription.pay.failed"));
            setSubmitting(false);
        } finally {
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

            <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
                <Card>
                    <h2 className="text-lg font-extrabold text-ink">{t("subscription.pay.cardInfo")}</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <Field
                            label={t("subscription.pay.cardNumber")}
                            hint={t("subscription.pay.cardNumberHint")}
                            placeholder="1234 5678 9012 3456"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.replace(/[^\d\s]/g, "").slice(0, 23))}
                            error={errors.card}
                            className="sm:col-span-2"
                            required
                        />
                        <Field
                            label={t("subscription.pay.expiry")}
                            hint={t("subscription.pay.expiryHint")}
                            placeholder="MM/YY"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            maxLength={7}
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                            error={errors.expiry}
                            required
                        />
                        <Field
                            label={t("subscription.pay.cvv")}
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                            error={errors.cvv}
                            required
                        />
                        <Field
                            label={t("subscription.pay.cardholder")}
                            autoComplete="cc-name"
                            value={cardholderName}
                            onChange={(e) => setCardholderName(e.target.value)}
                            error={errors.name}
                            className="sm:col-span-2"
                            required
                        />
                        <Field
                            label={t("subscription.pay.invoiceEmail")}
                            type="email"
                            autoComplete="email"
                            value={invoiceEmail}
                            onChange={(e) => setInvoiceEmail(e.target.value)}
                            error={errors.email}
                            className="sm:col-span-2"
                            required
                        />
                    </div>
                    <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("subscription.pay.secure")}
                    </p>
                </Card>

                <Card as="div" className="bg-ink text-white">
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
                    <Button type="submit" variant="accent" loading={submitting} className="mt-6 w-full">
                        {submitting ? t("subscription.pay.processing") : t("subscription.pay.confirm")}
                    </Button>
                </Card>
            </form>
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

/* ---------------- Success ---------------- */

function SuccessView({
    student,
    plan,
    planId,
    onBack,
}: {
    student: ParentStudent;
    plan?: Plan;
    planId: PaidPlanId;
    onBack: () => void;
}) {
    const { t, i18n } = useTranslation("parent");
    const headingRef = useRef<HTMLHeadingElement>(null);
    const planKey = `subscription.plans.${planId}`;
    const planName = t(`${planKey}.name`);
    const price = formatMoney(parsePrice(plan?.price) || (planId === "yearly" ? 1490000 : 149000), i18n.language);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    return (
        <Card className="mx-auto max-w-2xl text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-brand" aria-hidden="true" />
            <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-extrabold text-ink outline-none sm:text-3xl">
                {t("subscription.success.title")}
            </h1>
            <p className="mt-3 text-base text-muted">
                {t("subscription.success.message", { plan: planName, name: student.name })}
            </p>

            <section aria-labelledby="order-details" className="mt-6 rounded-2xl bg-surface p-5 text-left">
                <h2 id="order-details" className="text-base font-extrabold text-ink">
                    {t("subscription.success.details")}
                </h2>
                <dl className="mt-3 space-y-2 text-sm text-ink">
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted">{t("subscription.success.plan")}</dt>
                        <dd className="text-right font-semibold">
                            {planName} · {price} {t("subscription.perPeriod", { period: t(`${planKey}.period`) })}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted">{t("subscription.success.activatedFor")}</dt>
                        <dd className="text-right font-semibold">{student.name}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted">{t("subscription.success.autoRenew")}</dt>
                        <dd className="text-right font-semibold">{t("subscription.success.on")}</dd>
                    </div>
                </dl>
            </section>

            <Button onClick={onBack} className="mt-6">
                {t("subscription.success.back")}
            </Button>
        </Card>
    );
}
