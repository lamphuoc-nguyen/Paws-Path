import { Award, BookOpen, Crown, Info, Lock, Megaphone, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import { EmptyState } from "../../../components/ui/States";
import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { PlanBadge } from "../components/ParentUI";
import type { BadgeItem, DiaryItem, ParentStudent, SchoolActivity } from "../parentTypes";

type ReportsPageProps = {
    students: ParentStudent[];
    student?: ParentStudent;
    diary: DiaryItem[];
    activities: SchoolActivity[];
    badges: BadgeItem[];
    onSelectStudent: (studentId: string) => void;
    onUpgrade: (studentId: string) => void;
    onGoToChildren: () => void;
};

const LESSONS_TOTAL = 26;
const LESSONS_SAMPLE_DONE = 12;

export default function ReportsPage({
    students,
    student,
    diary,
    activities,
    badges,
    onSelectStudent,
    onUpgrade,
    onGoToChildren,
}: ReportsPageProps) {
    const { t } = useTranslation("parent");

    if (!student) {
        return (
            <>
                <PageHeader title={t("reports.title")} subtitle={t("reports.subtitle")} />
                <EmptyState
                    title={t("reports.emptyTitle")}
                    description={t("reports.emptyDescription")}
                    action={<Button onClick={onGoToChildren}>{t("reports.emptyAction")}</Button>}
                />
            </>
        );
    }

    const premium = student.subscription === "premium";
    const studentDiary = diary.filter((item) => item.studentId === student.id);
    const studentActivities = activities.filter((item) => item.studentId === student.id);
    const score = Math.max(0, Math.min(100, student.reportScore || 0));
    const lessonsDone = score > 0 ? LESSONS_SAMPLE_DONE : 0;

    const activityTone = {
        praise: "bg-accent/50 text-ink",
        reminder: "bg-amber-100 text-amber-900",
        badge: "bg-accent-pink/15 text-[#8A0F78]",
    } as const;

    return (
        <>
            <PageHeader
                title={t("reports.title")}
                subtitle={t("reports.subtitle")}
                actions={
                    students.length > 1 ? (
                        <Field
                            as="select"
                            label={t("reports.childSelector")}
                            value={student.id}
                            onChange={(e) => onSelectStudent(e.target.value)}
                            className="min-w-[14rem]"
                        >
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </Field>
                    ) : undefined
                }
            />

            <div className="mb-6 flex flex-col gap-3 rounded-3xl bg-ink px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <p className="min-w-0 break-words text-lg font-extrabold">{student.name}</p>
                    <PlanBadge premium={premium} />
                </div>
                <p className="flex items-start gap-2 text-sm text-white/85">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("common.sampleData")}
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="lg:row-span-1">
                    <h2 className="text-lg font-extrabold text-ink">{t("reports.scoreTitle")}</h2>
                    <p className="mt-3 text-sm font-semibold text-muted">
                        {score >= 80 ? t("reports.ratingGood") : t("reports.ratingFair")}
                    </p>
                    <p className="mt-1 text-5xl font-extrabold text-ink">{t("reports.scoreOutOf", { score })}</p>
                    <div
                        role="progressbar"
                        aria-label={t("reports.scoreTitle")}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={score}
                        className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"
                    >
                        <div className="h-full rounded-full bg-brand" style={{ width: `${score}%` }} />
                    </div>
                    <p className="mt-3 text-sm text-muted">
                        {t("reports.lessons", { done: lessonsDone, total: LESSONS_TOTAL })}
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Button
                            variant="secondary"
                            disabled
                            title={t("reports.aiReportSoon")}
                            aria-label={t("reports.aiReportSoon")}
                            className="flex-1"
                        >
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                            {t("reports.aiReport")}
                        </Button>
                        {!premium && (
                            <Button onClick={() => onUpgrade(student.id)} className="flex-1">
                                <Crown className="h-4 w-4" aria-hidden="true" />
                                {t("reports.buyPremium")}
                            </Button>
                        )}
                    </div>
                    {!premium && <p className="mt-3 text-sm text-muted">{t("reports.premiumHint")}</p>}
                </Card>

                <Card>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                        <Megaphone className="h-5 w-5 text-brand" aria-hidden="true" />
                        {t("reports.activitiesTitle")}
                    </h2>
                    {studentActivities.length > 0 ? (
                        <ul className="mt-4 space-y-3">
                            {studentActivities.map((activity) => (
                                <li key={activity.id} className="flex items-start gap-3 rounded-2xl bg-surface p-3">
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${activityTone[activity.type]}`}
                                    >
                                        {t(`reports.activityType.${activity.type}`)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-ink">{activity.text}</p>
                                        <p className="text-xs text-muted">{activity.time}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 text-sm text-muted">{t("reports.activitiesEmpty")}</p>
                    )}
                </Card>

                <Card>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                        <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" />
                        {t("reports.diaryTitle")}
                    </h2>
                    {studentDiary.length > 0 ? (
                        <ul className="mt-4 space-y-4">
                            {studentDiary.map((item) => (
                                <li key={item.id} className="border-l-4 border-accent pl-4">
                                    <p className="text-xs font-semibold text-muted">{item.time}</p>
                                    <p className="break-words text-sm text-ink">{item.content}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 text-sm text-muted">{t("reports.diaryEmpty")}</p>
                    )}
                </Card>

                <Card>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                        <Award className="h-5 w-5 text-brand" aria-hidden="true" />
                        {t("reports.badgesTitle")}
                    </h2>
                    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                        {badges.map((badge) => (
                            <li
                                key={badge.id}
                                className={`flex flex-col items-center gap-2 rounded-2xl p-3 text-center ${
                                    badge.unlocked ? "bg-accent/40" : "bg-slate-100"
                                }`}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                                        badge.unlocked
                                            ? badge.tone === "pink"
                                                ? "bg-accent-pink text-white"
                                                : "bg-brand text-white"
                                            : "bg-slate-300 text-slate-700"
                                    }`}
                                >
                                    {badge.unlocked ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                                </span>
                                <span className="text-sm font-bold text-ink">
                                    {t(`reports.badgeNames.${badge.id}`, { defaultValue: badge.label })}
                                </span>
                                <span className="text-xs font-medium text-muted">
                                    {badge.unlocked ? t("reports.badgeUnlocked") : t("reports.badgeLocked")}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>
        </>
    );
}
