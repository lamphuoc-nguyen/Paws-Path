import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import { EmptyState } from "../../../components/ui/States";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { useToast } from "../../../components/ui/Toast";
import { ChildCard } from "../components/ParentUI";
import type { ParentStudent, PlanId } from "../parentTypes";

type ChildrenPageProps = {
    parentName: string;
    students: ParentStudent[];
    onUpgrade: (studentId: string, planId?: Exclude<PlanId, "free">) => void;
    onViewReport: (studentId: string) => void;
    onLinkStudent: (username: string, inviteCode: string) => Promise<void>;
    onCreateStudent: (fullName: string, birthYear: number, username?: string) => Promise<void>;
};

type Mode = "create" | "link";
type Errors = Partial<Record<"fullName" | "birthYear" | "username" | "inviteCode", string>>;

export default function ChildrenPage({
    parentName,
    students,
    onUpgrade,
    onViewReport,
    onLinkStudent,
    onCreateStudent,
}: ChildrenPageProps) {
    const { t } = useTranslation("parent");
    const toast = useToast();
    const formRef = useRef<HTMLDivElement>(null);

    const [mode, setMode] = useState<Mode>("create");
    const [fullName, setFullName] = useState("");
    const [createUsername, setCreateUsername] = useState("");
    const [birthYear, setBirthYear] = useState("");
    const [linkUsername, setLinkUsername] = useState("");
    const [inviteCode, setInviteCode] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [submitting, setSubmitting] = useState(false);

    const maxYear = new Date().getFullYear();
    const minYear = maxYear - 25;

    function focusForm() {
        formRef.current?.scrollIntoView({ block: "center" });
        formRef.current?.querySelector<HTMLElement>("input")?.focus();
    }

    function switchMode(next: Mode) {
        setMode(next);
        setErrors({});
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        if (submitting) return;

        const next: Errors = {};
        if (mode === "create") {
            const year = Number(birthYear);
            if (!fullName.trim()) next.fullName = t("children.add.errorFullName");
            if (!Number.isInteger(year) || year < minYear || year > maxYear) {
                next.birthYear = t("children.add.errorBirthYear", { min: minYear, max: maxYear });
            }
        } else {
            if (!linkUsername.trim()) next.username = t("children.add.errorUsername");
            if (!inviteCode.trim()) next.inviteCode = t("children.add.errorInviteCode");
        }
        setErrors(next);
        if (Object.keys(next).length > 0) return;

        setSubmitting(true);
        try {
            if (mode === "create") {
                await onCreateStudent(fullName.trim(), Number(birthYear), createUsername.trim() || undefined);
                setFullName("");
                setBirthYear("");
                setCreateUsername("");
                toast.success(t("children.add.createdToast"));
            } else {
                await onLinkStudent(linkUsername.trim(), inviteCode.trim());
                setLinkUsername("");
                setInviteCode("");
                toast.success(t("children.add.linkedToast"));
            }
        } catch {
            toast.error(mode === "create" ? t("children.add.createFailed") : t("children.add.linkFailed"));
        } finally {
            setSubmitting(false);
        }
    }

    const modeBtn = (value: Mode, label: string) => (
        <button
            type="button"
            aria-pressed={mode === value}
            onClick={() => switchMode(value)}
            className={`min-h-[44px] flex-1 rounded-xl px-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                mode === value ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"
            }`}
        >
            {label}
        </button>
    );

    return (
        <>
            <PageHeader title={t("welcome", { name: parentName })} subtitle={t("welcomeSub")} />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start xl:grid-cols-[minmax(0,1fr)_26rem]">
                <section aria-labelledby="children-heading" className="min-w-0">
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                        <h2 id="children-heading" className="text-xl font-extrabold text-ink">
                            {t("children.title")}
                        </h2>
                        {students.length > 0 && (
                            <p className="text-sm font-medium text-muted">
                                {t("children.count", { count: students.length })}
                            </p>
                        )}
                    </div>

                    {students.length === 0 ? (
                        <EmptyState
                            title={t("children.emptyTitle")}
                            description={t("children.emptyDescription")}
                            action={
                                <Button onClick={focusForm}>
                                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                                    {t("children.emptyAction")}
                                </Button>
                            }
                        />
                    ) : (
                        <ul aria-label={t("children.listLabel")} className="grid gap-4 xl:grid-cols-2">
                            {students.map((student) => (
                                <li key={student.id} className="min-w-0">
                                    <ChildCard
                                        student={student}
                                        onUpgrade={() => onUpgrade(student.id, "monthly")}
                                        onViewReport={() => onViewReport(student.id)}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <div ref={formRef} className="min-w-0 lg:sticky lg:top-8">
                    <Card>
                        <h2 className="text-xl font-extrabold text-ink">{t("children.add.title")}</h2>
                        <p className="mt-1 text-sm text-muted">{t("children.add.subtitle")}</p>

                        <div
                            role="group"
                            aria-label={t("children.add.modeLabel")}
                            className="mt-5 flex gap-1 rounded-2xl bg-surface p-1"
                        >
                            {modeBtn("create", t("children.add.create"))}
                            {modeBtn("link", t("children.add.link"))}
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                            {mode === "create" ? (
                                <>
                                    <Field
                                        label={t("children.add.fullName")}
                                        placeholder={t("children.add.fullNamePlaceholder")}
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        error={errors.fullName}
                                        autoComplete="off"
                                        required
                                    />
                                    <Field
                                        label={t("children.add.birthYear")}
                                        placeholder={t("children.add.birthYearPlaceholder")}
                                        type="number"
                                        inputMode="numeric"
                                        min={minYear}
                                        max={maxYear}
                                        value={birthYear}
                                        onChange={(e) => setBirthYear(e.target.value)}
                                        error={errors.birthYear}
                                        required
                                    />
                                    <Field
                                        label={t("children.add.createUsername")}
                                        hint={t("children.add.createUsernameHint")}
                                        value={createUsername}
                                        onChange={(e) => setCreateUsername(e.target.value)}
                                        autoComplete="off"
                                    />
                                </>
                            ) : (
                                <>
                                    <Field
                                        label={t("children.add.linkUsername")}
                                        value={linkUsername}
                                        onChange={(e) => setLinkUsername(e.target.value)}
                                        error={errors.username}
                                        autoComplete="off"
                                        required
                                    />
                                    <Field
                                        label={t("children.add.inviteCode")}
                                        hint={t("children.add.inviteCodeHint")}
                                        value={inviteCode}
                                        onChange={(e) => setInviteCode(e.target.value)}
                                        error={errors.inviteCode}
                                        autoComplete="off"
                                        required
                                    />
                                </>
                            )}

                            <Button type="submit" loading={submitting} className="w-full">
                                {mode === "create" ? t("children.add.createSubmit") : t("children.add.linkSubmit")}
                            </Button>
                        </form>
                    </Card>
                </div>
            </div>
        </>
    );
}
