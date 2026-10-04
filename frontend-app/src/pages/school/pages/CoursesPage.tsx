import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { ChevronLeft, FileSpreadsheet, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Modal from "../../../components/ui/Modal";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { EmptyState } from "../../../components/ui/States";
import { useToast } from "../../../components/ui/Toast";
import { apiErrorMessage, gradeNumber, useFormat } from "../schoolUtils";
import type {
    ClassAccountRow,
    ClassCreatePayload,
    CourseView,
    GradeGroup,
    SchoolClass,
    SchoolTeacher,
} from "../schoolTypes";
import { DataTable, InfoRow, QrPlaceholder } from "../components/SchoolUI";
import type { Column } from "../components/SchoolUI";

type CoursesPageProps = {
    courseView: CourseView;
    setCourseView: (view: CourseView) => void;
    gradeGroups: GradeGroup[];
    teachers: SchoolTeacher[];
    recentClassAccounts: ClassAccountRow[];
    onCreateClass: (payload: ClassCreatePayload) => Promise<void>;
};

const GRADES = ["GRADE 6", "GRADE 7", "GRADE 8", "GRADE 9"];

/** Translates backend grade strings such as "GRADE 6". */
function useGradeLabel() {
    const { t } = useTranslation("school");
    return (grade: string) => {
        const n = gradeNumber(grade);
        return n === null ? grade : t("grade", { n });
    };
}

export default function CoursesPage({
    courseView,
    setCourseView,
    gradeGroups,
    teachers,
    recentClassAccounts,
    onCreateClass,
}: CoursesPageProps) {
    const { t } = useTranslation("school");
    const toast = useToast();

    const [form, setForm] = useState<ClassCreatePayload>({ grade: GRADES[0], className: "", teacherId: "" });
    const [nameError, setNameError] = useState("");
    const [creating, setCreating] = useState(false);

    function goToReview() {
        if (!form.className.trim()) {
            setNameError(t("courses.errors.nameRequired"));
            return;
        }
        setNameError("");
        setCourseView("create-step-2");
    }

    async function handleCreate() {
        setCreating(true);
        try {
            await onCreateClass({ ...form, className: form.className.trim() });
            toast.success(t("courses.toast.created"));
            setForm({ grade: form.grade, className: "", teacherId: form.teacherId });
            setCourseView("create-step-3");
        } catch (err) {
            toast.error(apiErrorMessage(err, t("courses.toast.createFailed")));
        } finally {
            setCreating(false);
        }
    }

    if (courseView === "list") {
        return <ClassroomList gradeGroups={gradeGroups} teachers={teachers} onNew={() => setCourseView("create-step-1")} />;
    }

    const step = courseView === "create-step-1" ? 1 : courseView === "create-step-2" ? 2 : 3;

    return (
        <section>
            <Button variant="ghost" className="-ml-3 mb-2" onClick={() => setCourseView("list")}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                {t("courses.back")}
            </Button>
            <PageHeader title={t("courses.create.title")} subtitle={t("courses.create.subtitle")} />
            <Stepper current={step} />

            {step === 1 && (
                <StepOne
                    form={form}
                    setForm={setForm}
                    teachers={teachers}
                    nameError={nameError}
                    onContinue={goToReview}
                />
            )}
            {step === 2 && (
                <StepTwo
                    form={form}
                    teachers={teachers}
                    creating={creating}
                    onBack={() => setCourseView("create-step-1")}
                    onCreate={handleCreate}
                />
            )}
            {step === 3 && <StepThree accounts={recentClassAccounts} onDone={() => setCourseView("list")} />}
        </section>
    );
}

/* ---------- Class list ---------- */

function ClassroomList({
    gradeGroups,
    teachers,
    onNew,
}: {
    gradeGroups: GradeGroup[];
    teachers: SchoolTeacher[];
    onNew: () => void;
}) {
    const { t } = useTranslation("school");
    const gradeLabel = useGradeLabel();
    const fmt = useFormat();
    const [keyword, setKeyword] = useState("");
    const [selected, setSelected] = useState<SchoolClass | null>(null);

    const groups = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        return gradeGroups
            .map((group) => ({ ...group, classes: group.classes.filter((c) => c.name.toLowerCase().includes(q)) }))
            .filter((group) => group.classes.length > 0);
    }, [gradeGroups, keyword]);

    const totalClasses = gradeGroups.reduce((sum, g) => sum + g.classes.length, 0);

    return (
        <section>
            <PageHeader
                title={t("courses.title")}
                subtitle={t("courses.subtitle")}
                actions={
                    <Button onClick={onNew}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t("courses.new")}
                    </Button>
                }
            />

            <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <h2 className="text-lg font-extrabold text-ink">{t("courses.active")}</h2>
                    <Field
                        className="w-full sm:max-w-xs"
                        label={t("courses.search")}
                        type="search"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder={t("courses.searchPlaceholder")}
                    />
                </div>

                <div className="mt-6 space-y-5">
                    {totalClasses === 0 ? (
                        <EmptyState
                            title={t("courses.empty.title")}
                            description={t("courses.empty.description")}
                            action={<Button onClick={onNew}>{t("courses.new")}</Button>}
                        />
                    ) : groups.length === 0 ? (
                        <EmptyState title={t("noResults.title")} description={t("noResults.description")} />
                    ) : (
                        groups.map((group) => (
                            <div key={group.grade} className="overflow-hidden rounded-2xl bg-surface">
                                <div className="flex items-center justify-between gap-3 bg-ink px-5 py-3 text-white">
                                    <h3 className="font-bold">{gradeLabel(group.grade)}</h3>
                                    <span className="text-sm text-white/80">
                                        {t("courses.classCount", { count: group.classes.length })}
                                    </span>
                                </div>
                                <ul className="flex flex-wrap gap-3 p-4">
                                    {group.classes.map((classItem) => (
                                        <li key={classItem.id}>
                                            <button
                                                type="button"
                                                onClick={() => setSelected(classItem)}
                                                aria-label={t("courses.viewClass", { name: classItem.name })}
                                                className="min-h-[44px] rounded-xl bg-brand px-5 font-semibold text-white transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2"
                                            >
                                                {classItem.name}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            <Modal
                open={selected !== null}
                onClose={() => setSelected(null)}
                title={t("courses.info.title")}
                size="sm"
                footer={<Button onClick={() => setSelected(null)}>{t("close", { ns: "common" })}</Button>}
            >
                {selected && (
                    <dl>
                        <InfoRow label={t("courses.info.name")} value={selected.name} />
                        <InfoRow label={t("courses.info.grade")} value={gradeLabel(selected.grade)} />
                        <InfoRow label={t("courses.info.students")} value={fmt.number(selected.studentCount)} />
                        <InfoRow
                            label={t("courses.info.teacher")}
                            value={
                                teachers.find((teacher) => teacher.id === selected.teacherId)?.name ??
                                t("courses.unassigned")
                            }
                        />
                    </dl>
                )}
            </Modal>
        </section>
    );
}

/* ---------- Create flow ---------- */

function Stepper({ current }: { current: number }) {
    const { t } = useTranslation("school");
    const steps = [t("courses.steps.info"), t("courses.steps.review"), t("courses.steps.done")];
    return (
        <ol className="mb-6 grid grid-cols-3 gap-2" aria-label={t("courses.steps.label")}>
            {steps.map((label, index) => {
                const n = index + 1;
                const active = n === current;
                return (
                    <li
                        key={label}
                        aria-current={active ? "step" : undefined}
                        className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold ${
                            active ? "bg-ink text-white" : n < current ? "bg-brand/10 text-brand" : "bg-white text-muted"
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                active ? "bg-accent text-ink" : "bg-slate-200 text-ink"
                            }`}
                        >
                            {n}
                        </span>
                        <span className="truncate">{label}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function ClassFields({
    form,
    setForm,
    teachers,
    nameError,
    readOnly,
}: {
    form: ClassCreatePayload;
    setForm?: (form: ClassCreatePayload) => void;
    teachers: SchoolTeacher[];
    nameError?: string;
    readOnly?: boolean;
}) {
    const { t } = useTranslation("school");
    const gradeLabel = useGradeLabel();
    const update = (patch: Partial<ClassCreatePayload>) => setForm?.({ ...form, ...patch });
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field
                as="select"
                label={t("courses.form.grade")}
                value={form.grade}
                disabled={readOnly}
                onChange={(event) => update({ grade: event.target.value })}
            >
                {GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                        {gradeLabel(grade)}
                    </option>
                ))}
            </Field>
            <Field
                label={t("courses.form.name")}
                required
                autoComplete="off"
                value={form.className}
                disabled={readOnly}
                error={nameError}
                onChange={(event) => update({ className: event.target.value })}
                placeholder={t("courses.form.namePlaceholder")}
            />
            <Field
                as="select"
                label={t("courses.form.teacher")}
                value={form.teacherId}
                disabled={readOnly}
                onChange={(event) => update({ teacherId: event.target.value })}
            >
                <option value="">{t("courses.unassigned")}</option>
                {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                    </option>
                ))}
            </Field>
        </div>
    );
}

function UploadStudentsPanel() {
    const { t } = useTranslation("school");
    return (
        <Card className="mt-6">
            <h2 className="text-lg font-extrabold text-ink">{t("courses.upload.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("courses.upload.desc")}</p>
            <div className="mt-5 flex flex-col items-center rounded-2xl bg-surface px-4 py-8 text-center">
                <FileSpreadsheet className="h-10 w-10 text-emerald-700" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-extrabold text-ink">{t("courses.upload.heading")}</h3>
                <p className="mt-1 text-sm text-muted">{t("courses.upload.format")}</p>
                <Button variant="secondary" className="mt-4" disabled title={t("comingSoon")}>
                    {t("chooseFile")}
                </Button>
                <p className="mt-2 text-sm text-muted">{t("comingSoon")}</p>
            </div>
        </Card>
    );
}

function StepOne({
    form,
    setForm,
    teachers,
    nameError,
    onContinue,
}: {
    form: ClassCreatePayload;
    setForm: (form: ClassCreatePayload) => void;
    teachers: SchoolTeacher[];
    nameError: string;
    onContinue: () => void;
}) {
    const { t } = useTranslation("school");
    function submit(event: FormEvent) {
        event.preventDefault();
        onContinue();
    }
    return (
        <>
            <Card>
                <h2 className="mb-4 text-lg font-extrabold text-ink">{t("courses.form.title")}</h2>
                <form onSubmit={submit} noValidate>
                    <ClassFields form={form} setForm={setForm} teachers={teachers} nameError={nameError} />
                    <div className="mt-6 flex justify-end">
                        <Button type="submit">{t("courses.continue")}</Button>
                    </div>
                </form>
            </Card>
            <UploadStudentsPanel />
        </>
    );
}

function StepTwo({
    form,
    teachers,
    creating,
    onBack,
    onCreate,
}: {
    form: ClassCreatePayload;
    teachers: SchoolTeacher[];
    creating: boolean;
    onBack: () => void;
    onCreate: () => void;
}) {
    const { t } = useTranslation("school");
    const gradeLabel = useGradeLabel();
    const teacherName = teachers.find((teacher) => teacher.id === form.teacherId)?.name ?? t("courses.unassigned");
    return (
        <Card>
            <h2 className="text-lg font-extrabold text-ink">{t("courses.review.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("courses.review.desc")}</p>
            <dl className="mt-4 max-w-xl">
                <InfoRow label={t("courses.form.grade")} value={gradeLabel(form.grade)} />
                <InfoRow label={t("courses.form.name")} value={form.className} />
                <InfoRow label={t("courses.form.teacher")} value={teacherName} />
            </dl>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" onClick={onBack} disabled={creating}>
                    {t("courses.back")}
                </Button>
                <Button loading={creating} onClick={onCreate}>
                    {creating ? t("courses.creating") : t("courses.create.submit")}
                </Button>
            </div>
        </Card>
    );
}

function StepThree({ accounts, onDone }: { accounts: ClassAccountRow[]; onDone: () => void }) {
    const { t } = useTranslation("school");
    const columns: Column<ClassAccountRow>[] = [
        { key: "name", header: t("courses.accounts.name"), cell: (row) => row.fullName },
        {
            key: "role",
            header: t("courses.accounts.role"),
            cell: (row) => t(`roles.${row.role.toLowerCase()}`, { defaultValue: row.role }),
        },
        { key: "code", header: t("courses.accounts.code"), cell: (row) => row.parentLinkCode },
        { key: "qr", header: t("courses.accounts.qr"), cell: () => <QrPlaceholder /> },
    ];
    return (
        <>
            <Card>
                <p role="status" className="font-bold text-emerald-800">
                    {t("courses.done.success")}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-ink">{t("courses.done.title")}</h2>
                <div className="mt-4">
                    {accounts.length === 0 ? (
                        <EmptyState title={t("courses.done.emptyTitle")} description={t("courses.done.emptyDesc")} />
                    ) : (
                        <DataTable
                            caption={t("courses.done.title")}
                            columns={columns}
                            rows={accounts}
                            getKey={(row) => row.id}
                        />
                    )}
                </div>
            </Card>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" disabled title={t("comingSoon")}>
                    {t("courses.done.exportPdf")}
                </Button>
                <Button onClick={onDone}>{t("courses.done.viewClasses")}</Button>
            </div>
        </>
    );
}
