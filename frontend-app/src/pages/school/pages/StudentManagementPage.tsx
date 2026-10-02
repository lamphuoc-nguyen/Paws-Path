import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Modal from "../../../components/ui/Modal";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { EmptyState } from "../../../components/ui/States";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, useFormat } from "../schoolUtils";
import type {
    GradeGroup,
    SchoolStudent,
    StudentCreatePayload,
    StudentCreateResponse,
} from "../schoolTypes";
import { DataTable, InfoRow, MetricCard, StatusPill } from "../components/SchoolUI";
import type { Column } from "../components/SchoolUI";

type StudentManagementPageProps = {
    students: SchoolStudent[];
    gradeGroups: GradeGroup[];
    onAddStudent: (payload: StudentCreatePayload) => Promise<StudentCreateResponse>;
};

/** Value stored by the backend when no parent is linked. */
const NOT_LINKED = "Not linked";
const ALL = "__all__";

type FormErrors = { name?: string; className?: string; birthYear?: string };

function defaultBirthYear() {
    return new Date().getFullYear() - 11;
}

export default function StudentManagementPage({ students, gradeGroups, onAddStudent }: StudentManagementPageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();
    const fmt = useFormat();

    const [keyword, setKeyword] = useState("");
    const [classFilter, setClassFilter] = useState(ALL);
    const [formOpen, setFormOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [credentials, setCredentials] = useState<StudentCreateResponse["student"] | null>(null);

    const classNames = useMemo(
        () => gradeGroups.flatMap((group) => group.classes).map((c) => c.name),
        [gradeGroups]
    );
    const [form, setForm] = useState({ name: "", className: "", birthYear: String(defaultBirthYear()) });
    // Fall back to the first class when nothing (or a stale class) is selected.
    const selectedClass = classNames.includes(form.className) ? form.className : (classNames[0] ?? "");

    const classOptions = useMemo(() => Array.from(new Set(students.map((s) => s.className))), [students]);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        return students.filter((student) => {
            const text = `${student.name} ${student.username} ${student.className} ${student.linkedParent}`;
            return text.toLowerCase().includes(q) && (classFilter === ALL || student.className === classFilter);
        });
    }, [students, keyword, classFilter]);

    const linkedCount = students.filter((s) => s.linkedParent !== NOT_LINKED).length;
    const activeCount = students.filter((s) => s.status === "Active").length;
    const share = (n: number) => fmt.percent((n / Math.max(students.length, 1)) * 100);

    function openForm() {
        setErrors({});
        setFormOpen(true);
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const year = Number(form.birthYear);
        const next: FormErrors = {};
        if (!form.name.trim()) next.name = t("students.errors.nameRequired");
        if (!selectedClass) next.className = t("students.errors.classRequired");
        if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear()) {
            next.birthYear = t("students.errors.birthYearInvalid", { min: 1990, max: new Date().getFullYear() });
        }
        setErrors(next);
        if (next.name || next.className || next.birthYear) return;

        setSaving(true);
        try {
            const res = await onAddStudent({
                name: form.name.trim(),
                className: selectedClass,
                birthYear: year,
                linkedParent: NOT_LINKED,
            });
            setForm({ name: "", className: selectedClass, birthYear: String(defaultBirthYear()) });
            setFormOpen(false);
            setCredentials(res.student);
            toast.success(t("students.toast.added"));
        } catch (err) {
            toast.error(apiErrorMessage(err, t("students.toast.addFailed")));
        } finally {
            setSaving(false);
        }
    }

    const columns: Column<SchoolStudent>[] = [
        { key: "name", header: t("students.columns.name"), cell: (row) => row.name },
        { key: "username", header: t("students.columns.username"), cell: (row) => row.username },
        { key: "class", header: t("students.columns.class"), cell: (row) => row.className },
        {
            key: "parent",
            header: t("students.columns.parent"),
            cell: (row) => (row.linkedParent === NOT_LINKED ? t("students.notLinked") : row.linkedParent),
        },
        { key: "activity", header: t("students.columns.activity"), cell: (row) => row.recentActivity },
        { key: "status", header: t("students.columns.status"), cell: (row) => <StatusPill status={row.status} /> },
    ];

    return (
        <section>
            <PageHeader
                title={t("students.title")}
                subtitle={t("students.subtitle")}
                actions={
                    <Button onClick={openForm}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t("students.add")}
                    </Button>
                }
            />

            <Card>
                <h2 className="text-lg font-extrabold text-ink">{t("students.listTitle")}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_220px]">
                    <Field
                        label={t("students.search")}
                        type="search"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder={t("students.searchPlaceholder")}
                    />
                    <Field
                        as="select"
                        label={t("students.classFilter")}
                        value={classFilter}
                        onChange={(event) => setClassFilter(event.target.value)}
                    >
                        <option value={ALL}>{t("students.allClasses")}</option>
                        {classOptions.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </Field>
                </div>

                <div className="mt-5">
                    {students.length === 0 ? (
                        <EmptyState
                            title={t("students.empty.title")}
                            description={t("students.empty.description")}
                            action={<Button onClick={openForm}>{t("students.add")}</Button>}
                        />
                    ) : filtered.length === 0 ? (
                        <EmptyState title={t("noResults.title")} description={t("noResults.description")} />
                    ) : (
                        <DataTable
                            caption={t("students.listTitle")}
                            columns={columns}
                            rows={filtered}
                            getKey={(row) => row.id}
                        />
                    )}
                </div>
            </Card>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MetricCard title={t("students.metrics.total")} value={fmt.number(students.length)} />
                <MetricCard
                    title={t("students.metrics.linked")}
                    value={fmt.number(linkedCount)}
                    note={t("students.metrics.share", { value: share(linkedCount) })}
                />
                <MetricCard
                    title={t("students.metrics.active")}
                    value={fmt.number(activeCount)}
                    note={t("students.metrics.share", { value: share(activeCount) })}
                />
            </div>

            <Modal
                open={formOpen}
                onClose={() => !saving && setFormOpen(false)}
                title={t("students.form.title")}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>
                            {t("cancel", { ns: "common" })}
                        </Button>
                        <Button type="submit" form="student-form" loading={saving}>
                            {t("save", { ns: "common" })}
                        </Button>
                    </>
                }
            >
                <form id="student-form" onSubmit={handleSubmit} noValidate className="space-y-4">
                    <Field
                        label={t("students.form.name")}
                        required
                        autoComplete="off"
                        value={form.name}
                        error={errors.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                    />
                    <Field
                        as="select"
                        label={t("students.form.class")}
                        required
                        value={selectedClass}
                        error={errors.className}
                        onChange={(event) => setForm({ ...form, className: event.target.value })}
                    >
                        {classNames.length === 0 && <option value="">{t("students.form.noClasses")}</option>}
                        {classNames.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </Field>
                    <Field
                        label={t("students.form.birthYear")}
                        type="number"
                        inputMode="numeric"
                        required
                        value={form.birthYear}
                        error={errors.birthYear}
                        onChange={(event) => setForm({ ...form, birthYear: event.target.value })}
                    />
                </form>
            </Modal>

            <Modal
                open={credentials !== null}
                onClose={() => setCredentials(null)}
                title={t("students.credentials.title")}
                size="sm"
                footer={<Button onClick={() => setCredentials(null)}>{t("close", { ns: "common" })}</Button>}
            >
                <p className="text-sm text-muted">{t("students.credentials.desc")}</p>
                <dl className="mt-4">
                    <InfoRow label={t("students.credentials.username")} value={credentials?.username ?? ""} />
                    {credentials?.temporaryPassword && (
                        <InfoRow label={t("students.credentials.password")} value={credentials.temporaryPassword} />
                    )}
                </dl>
            </Modal>
        </section>
    );
}
