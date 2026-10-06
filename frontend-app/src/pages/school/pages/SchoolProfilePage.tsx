import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Modal from "../../../components/ui/Modal";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { EmptyState } from "../../../components/ui/States";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, isValidEmail, useFormat } from "../schoolUtils";
import type { SchoolAdmin, SchoolBilling, SchoolProfile } from "../schoolTypes";
import { DataTable, InfoRow, StatusPill, SwitchControl } from "../components/SchoolUI";
import type { Column } from "../components/SchoolUI";

type SchoolProfilePageProps = {
    profile: SchoolProfile;
    billing: SchoolBilling;
    admins: SchoolAdmin[];
    onSaveProfile: (profile: SchoolProfile) => Promise<void>;
    onToggleAutoRenewal: (value: boolean) => Promise<void>;
    onRemoveAdmin: (adminId: string) => Promise<void>;
    onViewBilling: () => void;
};

type FormErrors = { schoolName?: string; schoolEmail?: string };

export default function SchoolProfilePage({
    profile,
    billing,
    admins,
    onSaveProfile,
    onToggleAutoRenewal,
    onRemoveAdmin,
    onViewBilling,
}: SchoolProfilePageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();
    const fmt = useFormat();

    const [form, setForm] = useState<SchoolProfile>(profile);
    const [errors, setErrors] = useState<FormErrors>({});
    const [saving, setSaving] = useState(false);
    const [renewing, setRenewing] = useState(false);
    const [removeTarget, setRemoveTarget] = useState<SchoolAdmin | null>(null);
    const [removing, setRemoving] = useState(false);

    // Re-sync when the server sends a fresh profile (e.g. after saving).
    const [syncedProfile, setSyncedProfile] = useState(profile);
    if (syncedProfile !== profile) {
        setSyncedProfile(profile);
        setForm(profile);
    }

    async function handleSave(event: FormEvent) {
        event.preventDefault();
        const next: FormErrors = {};
        if (!form.schoolName.trim()) next.schoolName = t("profile.errors.nameRequired");
        if (!form.schoolEmail.trim()) next.schoolEmail = t("profile.errors.emailRequired");
        else if (!isValidEmail(form.schoolEmail)) next.schoolEmail = t("profile.errors.emailInvalid");
        setErrors(next);
        if (next.schoolName || next.schoolEmail) return;

        setSaving(true);
        try {
            await onSaveProfile(form);
            toast.success(t("profile.toast.saved"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("profile.toast.saveFailed")));
        } finally {
            setSaving(false);
        }
    }

    async function handleToggleRenewal() {
        setRenewing(true);
        try {
            await onToggleAutoRenewal(!billing.autoRenewal);
            toast.success(t("profile.toast.renewalUpdated"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("profile.toast.renewalFailed")));
        } finally {
            setRenewing(false);
        }
    }

    async function handleRemove() {
        if (!removeTarget) return;
        setRemoving(true);
        try {
            await onRemoveAdmin(removeTarget.id);
            setRemoveTarget(null);
            toast.success(t("profile.toast.adminRemoved"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("profile.toast.adminRemoveFailed")));
        } finally {
            setRemoving(false);
        }
    }

    const setField = (key: keyof SchoolProfile) => (event: { target: { value: string } }) =>
        setForm({ ...form, [key]: event.target.value });

    const columns: Column<SchoolAdmin>[] = [
        { key: "name", header: t("profile.admins.name"), cell: (row) => row.fullName },
        { key: "email", header: t("profile.admins.email"), cell: (row) => row.email },
        {
            key: "role",
            header: t("profile.admins.role"),
            cell: (row) => t(`roles.${row.role.toLowerCase()}`, { defaultValue: row.role }),
        },
        {
            key: "actions",
            header: t("profile.admins.actions"),
            action: true,
            cell: (row) =>
                row.removable ? (
                    <Button
                        variant="secondary"
                        onClick={() => setRemoveTarget(row)}
                        aria-label={t("profile.admins.removeAria", { name: row.fullName })}
                    >
                        {t("profile.admins.remove")}
                    </Button>
                ) : (
                    <span className="text-sm text-muted">{t("profile.admins.protected")}</span>
                ),
        },
    ];

    return (
        <section>
            <PageHeader title={t("profile.title")} subtitle={t("profile.subtitle")} />

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <h2 className="text-lg font-extrabold text-ink">{t("profile.details.title")}</h2>
                    <form onSubmit={handleSave} noValidate className="mt-4 space-y-4">
                        <Field
                            label={t("profile.details.name")}
                            required
                            autoComplete="organization"
                            value={form.schoolName}
                            error={errors.schoolName}
                            onChange={setField("schoolName")}
                        />
                        <Field
                            label={t("profile.details.email")}
                            type="email"
                            required
                            autoComplete="email"
                            value={form.schoolEmail}
                            error={errors.schoolEmail}
                            onChange={setField("schoolEmail")}
                        />
                        <Field
                            label={t("profile.details.address")}
                            autoComplete="street-address"
                            value={form.schoolAddress}
                            onChange={setField("schoolAddress")}
                        />
                        <Field
                            label={t("profile.details.contact")}
                            autoComplete="name"
                            value={form.contactPerson}
                            onChange={setField("contactPerson")}
                        />
                        <Field
                            label={t("profile.details.phone")}
                            type="tel"
                            autoComplete="tel"
                            value={form.phone}
                            onChange={setField("phone")}
                        />
                        <Button type="submit" loading={saving}>
                            {t("profile.details.save")}
                        </Button>
                    </form>
                </Card>

                <Card>
                    <h2 className="text-lg font-extrabold text-ink">{t("profile.billing.title")}</h2>
                    <dl className="mt-3">
                        <InfoRow
                            label={t("profile.billing.plan")}
                            value={
                                <span className="flex flex-wrap items-center justify-end gap-2">
                                    {t(`plans.${billing.currentPlan}`, { defaultValue: billing.currentPlan })}
                                    <StatusPill status={billing.status} />
                                </span>
                            }
                        />
                        <InfoRow label={t("profile.billing.renewal")} value={billing.nextRenewal ? fmt.date(billing.nextRenewal) : "—"} />
                        <div className="flex items-center justify-between gap-4 py-1">
                            <dt id="auto-renewal-label" className="text-sm font-semibold text-muted">
                                {t("profile.billing.autoRenewal")}
                            </dt>
                            <dd>
                                <SwitchControl
                                    checked={billing.autoRenewal}
                                    onChange={handleToggleRenewal}
                                    labelledBy="auto-renewal-label"
                                    disabled={renewing}
                                />
                            </dd>
                        </div>
                    </dl>
                    <Button variant="secondary" className="mt-5" onClick={onViewBilling}>
                        {t("profile.billing.view")}
                    </Button>
                </Card>
            </div>

            <Card className="mt-6">
                <h2 className="text-lg font-extrabold text-ink">{t("profile.admins.title")}</h2>
                <div className="mt-4">
                    {admins.length === 0 ? (
                        <EmptyState title={t("profile.admins.emptyTitle")} description={t("profile.admins.emptyDesc")} />
                    ) : (
                        <DataTable
                            caption={t("profile.admins.title")}
                            columns={columns}
                            rows={admins}
                            getKey={(row) => row.id}
                        />
                    )}
                </div>
            </Card>

            <Modal
                open={removeTarget !== null}
                onClose={() => !removing && setRemoveTarget(null)}
                title={t("profile.admins.confirmTitle")}
                size="sm"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setRemoveTarget(null)} disabled={removing}>
                            {t("cancel", { ns: "common" })}
                        </Button>
                        <Button variant="danger" loading={removing} onClick={handleRemove}>
                            {t("profile.admins.remove")}
                        </Button>
                    </>
                }
            >
                <p className="text-ink">{t("profile.admins.confirmBody", { name: removeTarget?.fullName ?? "" })}</p>
            </Modal>
        </section>
    );
}
