import type { ReactNode } from "react";
import { ClipboardList, LayoutDashboard, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, PageHeader } from "../../../components/ui/PageHeader";
import { topClasses, weeklyInteractionHours } from "../schoolData";
import { useFormat } from "../schoolUtils";
import type { SchoolBilling, SchoolStats } from "../schoolTypes";
import { MetricCard } from "../components/SchoolUI";

type OverviewPageProps = {
    stats: SchoolStats;
    billing: SchoolBilling;
    onAddStudents: () => void;
    onCreateClass: () => void;
};

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export default function OverviewPage({ stats, billing, onAddStudents, onCreateClass }: OverviewPageProps) {
    const { t } = useTranslation("school");
    const fmt = useFormat();

    return (
        <section>
            <PageHeader
                title={t("overview.title")}
                subtitle={billing.status === "Active" ? t("overview.subtitleActive") : t("overview.subtitlePending")}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MetricCard title={t("overview.totalStudents")} value={fmt.number(stats.totalStudents)} />
                <MetricCard title={t("overview.totalClasses")} value={fmt.number(stats.totalClasses)} />
                <MetricCard title={t("overview.activeReports")} value={fmt.number(stats.activeReports)} />
            </div>

            <h2 className="mb-3 mt-10 text-lg font-extrabold text-ink">{t("overview.quickActions")}</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <QuickAction
                    icon={<Plus />}
                    title={t("overview.addStudents.title")}
                    desc={t("overview.addStudents.desc")}
                    onClick={onAddStudents}
                />
                <QuickAction
                    icon={<LayoutDashboard />}
                    title={t("overview.createClasses.title")}
                    desc={t("overview.createClasses.desc")}
                    onClick={onCreateClass}
                />
                <QuickAction
                    icon={<ClipboardList />}
                    title={t("overview.viewReports.title")}
                    desc={t("overview.viewReports.desc")}
                    disabledHint={t("comingSoon")}
                />
            </div>

            <div className="mb-3 mt-10">
                <h2 className="text-lg font-extrabold text-ink">{t("overview.schoolStats.title")}</h2>
                <p className="mt-1 text-sm text-muted">{t("overview.schoolStats.desc")}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MetricCard
                    title={t("overview.avgHours")}
                    value={stats.averageInteractionHours}
                    note={t("overview.trend", { value: fmt.signedPercent(12) })}
                />
                <MetricCard
                    title={t("overview.completion")}
                    value={fmt.percent(stats.taskCompletionRate)}
                    progress={stats.taskCompletionRate}
                />
                <MetricCard
                    title={t("overview.mostActive")}
                    value={stats.mostActiveClass}
                    note={t("overview.mostActiveNote", { value: fmt.percent(92) })}
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
                <ChartCard />
                <TopClassCard />
            </div>
        </section>
    );
}

function QuickAction({
    icon,
    title,
    desc,
    onClick,
    disabledHint,
}: {
    icon: ReactNode;
    title: string;
    desc: string;
    onClick?: () => void;
    disabledHint?: string;
}) {
    const disabled = !onClick;
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            title={disabledHint}
            className="flex min-h-[72px] items-center gap-4 rounded-3xl border border-slate-200/70 bg-white p-4 text-left shadow-sm transition hover:border-brand/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-slate-200/70 disabled:hover:shadow-sm"
        >
            <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/40 text-ink [&>svg]:h-6 [&>svg]:w-6"
            >
                {icon}
            </span>
            <span className="min-w-0">
                <span className="block font-extrabold text-ink">{title}</span>
                <span className="block text-sm text-muted">{disabledHint ? `${desc} · ${disabledHint}` : desc}</span>
            </span>
        </button>
    );
}

function ChartCard() {
    const { t } = useTranslation("school");
    const fmt = useFormat();
    const max = Math.max(...weeklyInteractionHours);

    return (
        <Card>
            <h2 className="text-lg font-extrabold text-ink">{t("overview.chart.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("overview.chart.subtitle")}</p>

            <ul className="mt-6 flex h-52 items-end justify-between gap-2 sm:gap-4">
                {weeklyInteractionHours.map((hours, index) => (
                    <li key={DAY_KEYS[index]} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                        <span className="sr-only">
                            {t("overview.chart.bar", {
                                day: t(`overview.chart.days.${DAY_KEYS[index]}`),
                                value: fmt.hours(hours),
                            })}
                        </span>
                        <div
                            aria-hidden="true"
                            className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-brand to-brand-400"
                            style={{ height: `${(hours / max) * 100}%` }}
                        />
                        <span aria-hidden="true" className="text-xs font-semibold text-muted sm:text-sm">
                            {t(`overview.chart.days.${DAY_KEYS[index]}`)}
                        </span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}

function TopClassCard() {
    const { t } = useTranslation("school");
    const fmt = useFormat();

    return (
        <Card>
            <h2 className="text-lg font-extrabold text-ink">{t("overview.top.title")}</h2>

            <ol className="mt-4 divide-y divide-slate-100">
                {topClasses.map((item, index) => (
                    <li key={item.className} className="flex min-h-[60px] items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <span
                                aria-hidden="true"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                                    index < 2 ? "bg-accent text-ink" : "bg-slate-200 text-ink"
                                }`}
                            >
                                {index + 1}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate font-bold text-ink">{item.className}</p>
                                <p className="truncate text-sm text-muted">
                                    {t("overview.top.teacher", { name: item.teacher })}
                                </p>
                            </div>
                        </div>
                        <span className="font-extrabold text-ink">{fmt.percent(item.rate)}</span>
                    </li>
                ))}
            </ol>
        </Card>
    );
}
