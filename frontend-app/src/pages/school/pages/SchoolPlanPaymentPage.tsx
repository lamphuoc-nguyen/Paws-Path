import { useState } from "react";
import type { FormEvent } from "react";
import { Building2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, useFormat } from "../schoolUtils";
import type { SchoolBilling, SchoolPaymentPayload } from "../schoolTypes";
import { InfoRow, StatusPill } from "../components/SchoolUI";

type SchoolPlanPaymentPageProps = {
    billing: SchoolBilling;
    onConfirmPayment: (payload: SchoolPaymentPayload) => Promise<void>;
};

const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;
const PLAN_PRICE_VND = 50_000_000;

export default function SchoolPlanPaymentPage({ billing, onConfirmPayment }: SchoolPlanPaymentPageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();
    const fmt = useFormat();

    const [receiptFileName, setReceiptFileName] = useState("");
    const [fileKey, setFileKey] = useState(0);
    const [note, setNote] = useState("");
    const [fileError, setFileError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [copiedValue, setCopiedValue] = useState<string | null>(null);

    async function copy(value: string) {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedValue(value);
            toast.success(t("payment.copied"));
        } catch {
            toast.error(t("payment.copyFailed"));
        }
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (!receiptFileName) {
            setFileError(t("payment.errors.fileRequired"));
            return;
        }
        setSubmitting(true);
        try {
            await onConfirmPayment({ receiptFileName, note });
            setReceiptFileName("");
            setNote("");
            setFileKey((k) => k + 1);
            toast.success(t("payment.toast.sent"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("payment.toast.failed")));
        } finally {
            setSubmitting(false);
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
                    <InfoRow label={t("payment.nextRenewal")} value={fmt.date(billing.nextRenewal)} />
                </dl>
            </Card>

            <div className="mb-6 flex items-start gap-4 rounded-3xl bg-brand/10 p-5">
                <Building2 className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
                <div>
                    <h2 className="font-extrabold text-brand">{t("payment.bank.title")}</h2>
                    <p className="mt-1 text-sm text-ink">{t("payment.bank.desc")}</p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <h2 className="text-lg font-extrabold text-ink">{t("payment.details.title")}</h2>
                    <dl className="mt-3">
                        <InfoRow label={t("payment.details.bank")} value="Vietcombank - CN Ha Noi" />
                        <InfoRow
                            label={t("payment.details.account")}
                            value="0123 456 789"
                            copyValue="0123456789"
                            onCopy={copy}
                            copied={copiedValue === "0123456789"}
                        />
                        <InfoRow label={t("payment.details.holder")} value="CÔNG TY PAWS&PATH" />
                        <InfoRow label={t("payment.details.amount")} value={fmt.vnd(PLAN_PRICE_VND)} />
                        <InfoRow
                            label={t("payment.details.content")}
                            value="SCHOOL FPTU"
                            copyValue="SCHOOL FPTU"
                            onCopy={copy}
                            copied={copiedValue === "SCHOOL FPTU"}
                        />
                    </dl>
                </Card>

                <Card>
                    <h2 className="text-lg font-extrabold text-ink">{t("payment.upload.title")}</h2>
                    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
                        <Field
                            key={fileKey}
                            label={t("payment.upload.file")}
                            hint={t("payment.upload.hint")}
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            required
                            error={fileError}
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file && file.size > MAX_RECEIPT_BYTES) {
                                    event.target.value = "";
                                    setReceiptFileName("");
                                    setFileError(t("payment.errors.fileTooLarge"));
                                    return;
                                }
                                setFileError("");
                                setReceiptFileName(file?.name ?? "");
                            }}
                        />
                        <Field
                            label={t("payment.upload.note")}
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            placeholder={t("payment.upload.notePlaceholder")}
                        />
                        <Button type="submit" variant="accent" loading={submitting} className="w-full">
                            {submitting ? t("payment.upload.sending") : t("payment.upload.submit")}
                        </Button>
                    </form>
                </Card>
            </div>
        </section>
    );
}
