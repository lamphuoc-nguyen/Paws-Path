import {
    ClipboardList,
    LayoutDashboard,
    Plus,
} from "lucide-react";

import { topClasses } from "../schoolData";

import type { SchoolStats } from "../schoolTypes";

import {
    MetricCard,
    PageTitle,
    QuickAction,
    WhitePanel,
} from "../components/SchoolUI";

type OverviewPageProps = {
    stats: SchoolStats;
};

export default function OverviewPage({ stats }: OverviewPageProps) {
    return (
        <section>
            <PageTitle
                title="Overview"
                desc="School Plan is Active – Unlimited Students"
            />

            <div className="mt-6 grid grid-cols-3 gap-5">
                <MetricCard
                    title="Total Students"
                    value={String(stats.totalStudents)}
                />

                <MetricCard
                    title="Total Classes"
                    value={String(stats.totalClasses)}
                />

                <MetricCard
                    title="Active Reports"
                    value={String(stats.activeReports)}
                />
            </div>

            <div className="mt-9 grid grid-cols-3 gap-5">
                <QuickAction
                    icon={<Plus size={22} />}
                    title="Add Students"
                    desc="Enter manually or import a student list"
                />

                <QuickAction
                    icon={<LayoutDashboard size={22} />}
                    title="Create Classes"
                    desc="Organize students into classes"
                />

                <QuickAction
                    icon={<ClipboardList size={22} />}
                    title="View Reports"
                    desc="Track learning progress across the school"
                />
            </div>

            <div className="mt-9">
                <PageTitle
                    title="School-wide Statistics"
                    desc="Overview of student engagement and exploration performance"
                />
            </div>

            <div className="mt-8 grid grid-cols-3 items-stretch gap-5">
                <MetricCard
                    title="Average Interaction Hours / Week"
                    value={stats.averageInteractionHours}
                    note="↑ +12% vs. last week"
                />

                <MetricCard
                    title="Task Completion Rate"
                    value={`${stats.taskCompletionRate}%`}
                    progress
                />

                <MetricCard
                    title="Most Active Class"
                    value={stats.mostActiveClass}
                    note="92% active students this week"
                />
            </div>

            <div className="mt-8 grid grid-cols-[1fr_420px] items-start gap-[80px]">
                <ChartCard />
                <TopClassCard />
            </div>
        </section>
    );
}

function ChartCard() {
    const heights = [98, 124, 86, 146, 124, 162, 104];
    const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    return (
        <WhitePanel className="min-h-[300px] px-4 py-7">
            <h3 className="text-[16px] font-extrabold">
                Daily 3D Map Interaction Hours
            </h3>

            <p className="mt-1 text-[16px] leading-none text-[#A6A6A6]">
                Last 7 Days
            </p>

            <div className="mt-8 flex h-[190px] items-end gap-7">
                {heights.map((height, index) => (
                    <div
                        key={days[index]}
                        className="flex flex-col items-center gap-2"
                    >
                        <div
                            className="w-[40px] rounded-t-[5px] bg-gradient-to-b from-[#FF3BFF] to-[#A95AF7]"
                            style={{ height }}
                        />

                        <span className="text-[16px] leading-none">
                            {days[index]}
                        </span>
                    </div>
                ))}
            </div>
        </WhitePanel>
    );
}

function TopClassCard() {
    return (
        <WhitePanel className="min-h-[300px] px-4 py-7">
            <h3 className="text-[16px] font-extrabold">
                Top Active Classes / Teachers
            </h3>

            <div className="mt-6 divide-y">
                {topClasses.map(([className, teacher, rate], index) => (
                    <div
                        key={className}
                        className="flex min-h-[58px] items-center justify-between py-3"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className={`flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold text-white ${index < 2
                                        ? "bg-gradient-to-b from-[#FF3BFF] to-[#A95AF7]"
                                        : "bg-gray-400"
                                    }`}
                            >
                                {index + 1}
                            </div>

                            <div className="leading-tight">
                                <p className="text-[16px]">{className}</p>
                                <p className="text-[16px]">{teacher}</p>
                            </div>
                        </div>

                        <span className="pl-4 text-[16px] font-extrabold">
                            {rate}
                        </span>
                    </div>
                ))}
            </div>
        </WhitePanel>
    );
}