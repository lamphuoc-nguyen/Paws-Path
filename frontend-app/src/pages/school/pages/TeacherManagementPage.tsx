import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FileSpreadsheet, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Modal from "../../../components/ui/Modal";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { EmptyState } from "../../../components/ui/States";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, isValidEmail } from "../schoolUtils";
import type { SchoolTeacher, TeacherCreatePayload, TeacherStatus } from "../schoolTypes";
import { DataTable, StatusPill } from "../components/SchoolUI";
import type { Column } from "../components/SchoolUI";

type TeacherManagementPageProps = {
    teachers: SchoolTeacher[];
    onAddTeacher: (payload: TeacherCreatePayload) => Promise<void>;
    onUpdateTeacherStatus: (teacherId: string, status: TeacherStatus) => Promise<void>;
};

/** Value stored by the backend when no class is chosen. */
const DEFAULT_ASSIGNED = "Geography – Unassigned";

type FormErrors = { name?: string; email?: string };

export default function TeacherManagementPage({
    teachers,
    onAddTeacher,
    onUpdateTeacherStatus,
}: TeacherManagementPageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();

    const [keyword, setKeyword] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState<TeacherCreatePayload>({ name: "", email: "", assigned: "" });
    const [errors, setErrors] = useState<FormErrors>({});
    const [saving, setSaving] = useState(false);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        return teachers.filter((teacher) =>
            `${teacher.name} ${teacher.email} ${teacher.assigned}`.toLowerCase().includes(q)
        );
    }, [teachers, keyword]);

    function openForm() {
        setErrors({});
        setFormOpen(true);
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const next: FormErrors = {};
        if (!form.name.trim()) next.name = t("teachers.errors.nameRequired");
        if (!form.email.trim()) next.email = t("teachers.errors.emailRequired");
        else if (!isValidEmail(form.email)) next.email = t("teachers.errors.emailInvalid");
        setErrors(next);
        if (next.name || next.email) return;

        setSaving(true);
        try {
            await onAddTeacher({
                name: form.name.trim(),
                email: form.email.trim(),
                assigned: form.assigned.trim() || DEFAULT_ASSIGNED,
            });
            setForm({ name: "", email: "", assigned: "" });
            setFormOpen(false);
            toast.success(t("teachers.toast.added"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("teachers.toast.addFailed")));
        } finally {
            setSaving(false);
        }
    }

    async function handleToggle(teacher: SchoolTeacher) {
        const next: TeacherStatus = teacher.status === "Active" ? "Not Activated" : "Active";
        setTogglingId(teacher.id);
        try {
            await onUpdateTeacherStatus(teacher.id, next);
            toast.success(t("teachers.toast.statusUpdated"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("teachers.toast.statusFailed")));
        } finally {
            setTogglingId(null);
        }
    }

    const columns: Column<SchoolTeacher>[] = [
        { key: "name", header: t("teachers.columns.name"), cell: (row) => row.name },
        { key: "email", header: t("teachers.columns.email"), cell: (row) => row.email },
        { key: "assigned", header: t("teachers.columns.assigned"), cell: (row) => row.assigned },
        { key: "status", header: t("teachers.columns.status"), cell: (row) => <StatusPill status={row.status} /> },
        {
            key: "actions",
            header: t("teachers.columns.actions"),
            action: true,
            cell: (row) => (
                <Button
                    variant="secondary"
                    loading={togglingId === row.id}
                    disabled={togglingId !== null}
                    onClick={() => handleToggle(row)}
                    aria-label={t(row.status === "Active" ? "teachers.deactivateAria" : "teachers.activateAria", {
                        name: row.name,
                    })}
                >
                    {t(row.status === "Active" ? "teachers.deactivate" : "teachers.activate")}
                </Button>
            ),
        },
    ];

    return (
        <section>
            <PageHeader
                title={t("teachers.title")}
                subtitle={t("teachers.subtitle")}
                actions={
                    <Button onClick={openForm}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t("teachers.add")}
                    </Button>
                }
            />

            <Card>
                <h2 className="text-lg font-extrabold text-ink">{t("teachers.listTitle")}</h2>
                <Field
                    className="mt-4 max-w-xl"
                    label={t("teachers.search")}
                    type="search"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder={t("teachers.searchPlaceholder")}
                />

                <div className="mt-5">
                    {teachers.length === 0 ? (
                        <EmptyState
                            title={t("teachers.empty.title")}
                            description={t("teachers.empty.description")}
                            action={<Button onClick={openForm}>{t("teachers.add")}</Button>}
                        />
                    ) : filtered.length === 0 ? (
                        <EmptyState title={t("noResults.title")} description={t("noResults.description")} />
                    ) : (
                        <DataTable
                            caption={t("teachers.listTitle")}
                            columns={columns}
                            rows={filtered}
                            getKey={(row) => row.id}
                        />
                    )}
                </div>
            </Card>

            <Card className="mt-6">
                <h2 className="text-lg font-extrabold text-ink">{t("teachers.bulk.title")}</h2>
                <p className="mt-1 text-sm text-muted">{t("teachers.bulk.desc")}</p>
                <div className="mt-5 flex flex-col items-center rounded-2xl bg-surface px-4 py-8 text-center">
                    <FileSpreadsheet className="h-10 w-10 text-emerald-700" aria-hidden="true" />
                    <h3 className="mt-3 text-lg font-extrabold text-ink">{t("teachers.bulk.upload")}</h3>
                    <p className="mt-1 text-sm text-muted">{t("teachers.bulk.format")}</p>
                    <Button variant="secondary" className="mt-4" disabled title={t("comingSoon")}>
                        {t("chooseFile")}
                    </Button>
                    <p className="mt-2 text-sm text-muted">{t("comingSoon")}</p>
                </div>
            </Card>

            <Modal
                open={formOpen}
                onClose={() => !saving && setFormOpen(false)}
                title={t("teachers.form.title")}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>
                            {t("cancel", { ns: "common" })}
                        </Button>
                        <Button type="submit" form="teacher-form" loading={saving}>
                            {t("save", { ns: "common" })}
                        </Button>
                    </>
                }
            >
                <form id="teacher-form" onSubmit={handleSubmit} noValidate className="space-y-4">
                    <Field
                        label={t("teachers.form.name")}
                        required
                        autoComplete="off"
                        value={form.name}
                        error={errors.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                    />
                    <Field
                        label={t("teachers.form.email")}
                        type="email"
                        required
                        autoComplete="off"
                        value={form.email}
                        error={errors.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                    />
                    <Field
                        label={t("teachers.form.assigned")}
                        hint={t("teachers.form.assignedHint")}
                        value={form.assigned}
                        onChange={(event) => setForm({ ...form, assigned: event.target.value })}
                    />
                </form>
            </Modal>
        </section>
    );
}
