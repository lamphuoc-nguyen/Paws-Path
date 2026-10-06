import { useRef, useState } from "react";
import { CreditCard, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, useFormat } from "../schoolUtils";
import type { SchoolBilling } from "../schoolTypes";
import { InfoRow, StatusPill } from "../components/SchoolUI";

type SchoolPlanPaymentPageProps = {
    billing: SchoolBilling;
    /** Sends the browser to VNPay; the result comes back on /payment/result. */
    onStartPayment: () => Promise<void>;
};

const PLAN_PRICE_VND = 50_000_000;

export default function SchoolPlanPaymentPage({ billing, onStartPayment }: SchoolPlanPaymentPageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();
    const fmt = useFormat();
    const inFlight = useRef(false);
    const [redirecting, setRedirecting] = useState(false);

    async function handlePay() {
        if (inFlight.current) return;
        inFlight.current = true;
        setRedirecting(true);
        try {
            // Navigates away to VNPay on success, so the button stays in its loading state
            await onStartPayment();
        } catch (err) {
            toast.error(apiErrorMessage(err, t("payment.failed")));
            setRedirecting(false);
            inFlight.current = false;
        }
    }

    return (
        <section>
            <PageHeader title={t("payment.title")} subtitle={t("payment.subtitle")} />

            <Card as="div" className="mb-6">
                <h2 className="sr-only">{t("payment.summary")}</h2>
                <dl className="grid gap-x-8 sm:grid-cols-3">
                    <InfoRow
                        label={t("payment.currentPlan")}
                        value={t(`plans.${billing.currentPlan}`, { defaultValue: billing.currentPlan })}
                    />
                    <InfoRow label={t("payment.status")} value={<StatusPill status={billing.status} />} />
                    <InfoRow
                        label={t("payment.nextRenewal")}
                        value={billing.nextRenewal ? fmt.date(billing.nextRenewal) : "—"}
                    />
                </dl>
            </Card>

            <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                    <CreditCard className="h-5 w-5 text-brand" aria-hidden="true" />
                    {t("payment.vnpay.title")}
                </h2>
                <p className="mt-3 text-base text-ink">{t("payment.vnpay.desc")}</p>
                {billing.status === "Active" && <p className="mt-2 text-sm text-muted">{t("payment.vnpay.extend")}</p>}
                <dl className="mt-4">
                    <InfoRow label={t("payment.amount")} value={fmt.vnd(PLAN_PRICE_VND)} />
                </dl>
                <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("payment.vnpay.secure")}
                </p>
                <Button variant="accent" loading={redirecting} onClick={handlePay} className="mt-6 w-full sm:w-auto">
                    {redirecting ? t("payment.redirecting") : t("payment.payButton")}
                </Button>
            </Card>
        </section>
    );
}
