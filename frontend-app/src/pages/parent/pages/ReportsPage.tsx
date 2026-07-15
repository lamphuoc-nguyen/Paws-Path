import type {
    BadgeItem,
    DiaryItem as DiaryItemType,
    ParentStudent,
    SchoolActivity,
} from "../parentTypes";

import {
    ActivityIcon,
    ActivityItem,
    BadgeIcon,
    DiaryItem,
} from "../components/ParentUI";

type ReportsPageProps = {
    student: ParentStudent;
    diary: DiaryItemType[];
    activities: SchoolActivity[];
    badges: BadgeItem[];
    onUpgrade: (studentId: string) => void;
    onGoToChildren?: () => void;
};

export default function ReportsPage({
    student,
    diary,
    activities,
    badges,
    onUpgrade,
    onGoToChildren,
}: ReportsPageProps) {
    if (!student) {
        return (
            <section className="mt-14 rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] p-10 text-center text-white">
                <h2 className="text-[28px] font-extrabold">No students found</h2>
                <p className="mt-4 text-[18px]">Please add or link a student in the Children tab to view reports.</p>
            </section>
        );
    }

    const studentDiary = diary.filter((item) => item.studentId === student.id);

    const studentActivities = activities.filter(
        (item) => item.studentId === student.id
    );

    return (
        <section className="mt-14 rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] p-6">
            <div className="mb-6 flex items-center gap-8 rounded-full bg-[#1D5DE8] px-10 py-5 text-white">
                <span className="text-[26px] font-extrabold">PROFILE</span>

                <span className="rounded-full bg-white px-8 py-2 text-[24px] font-extrabold text-[#002DAC]">
                    {student.name.toUpperCase()}
                </span>

                <span className="rounded-full bg-[#D9D9D9] px-8 py-1 text-black">
                    {student.subscription === "premium" ? "Premium" : "Free"}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[45%_1fr]">
                <div className="rounded-[28px] bg-white/95 p-7 shadow">
                    <h2 className="text-[28px] font-extrabold text-black">
                        Travel Diary
                    </h2>

                    <div className="mt-6 space-y-5 text-[18px] text-black">
                        {studentDiary.length > 0 ? (
                            studentDiary.map((item) => (
                                <DiaryItem key={item.id} time={item.time}>
                                    {item.content}
                                </DiaryItem>
                            ))
                        ) : (
                            <p className="text-[16px] text-[#5A5A5A] italic">No travel diary entries found. Start a journey to see updates here.</p>
                        )}
                    </div>
                </div>

                <div>
                    <div className="mb-6 flex items-center justify-between px-4">
                        <h2 className="text-[28px] font-extrabold text-white">
                            SCHOOL ANNOUNCEMENTS
                        </h2>

                        {student.subscription === "free" && (
                            <button
                                type="button"
                                onClick={() => onUpgrade(student.id)}
                                className="rounded-full bg-[#C2FE47] px-8 py-2 text-[16px] text-black"
                            >
                                Buy Premium
                            </button>
                        )}
                    </div>

                    <div className="rounded-[28px] bg-white p-8 shadow">
                        <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                            RECENT ACTIVITIES
                        </h3>

                        {studentActivities.length > 0 ? (
                            studentActivities.map((activity) => (
                                <ActivityItem
                                    key={activity.id}
                                    icon={<ActivityIcon type={activity.type} />}
                                    text={activity.text}
                                    time={activity.time}
                                />
                            ))
                        ) : (
                            <div className="mt-6 text-center">
                                <p className="mb-5 text-[16px] text-[#5A5A5A] italic">No recent activities. This student might not be linked to a school class yet.</p>
                                {onGoToChildren && (
                                    <button
                                        type="button"
                                        onClick={onGoToChildren}
                                        className="rounded-full bg-gradient-to-r from-[#3EA7FE] to-[#1455E2] px-6 py-2 text-white shadow-md transition-transform hover:scale-105"
                                    >
                                        Link Student to School
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="rounded-[28px] bg-[#9CD1FF] p-7 shadow">
                    <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                        Collected badges
                    </h3>

                    <div className="mt-8 flex flex-wrap items-center gap-10">
                        {badges && badges.length > 0 ? (
                            badges.map((badge) => (
                                <BadgeIcon
                                    key={badge.id}
                                    label={badge.label}
                                    tone={badge.tone}
                                    unlocked={badge.unlocked}
                                />
                            ))
                        ) : (
                            <>
                                <BadgeIcon label="First Lesson" tone="locked" unlocked={false} />
                                <BadgeIcon label="Quick Learner" tone="locked" unlocked={false} />
                                <BadgeIcon label="Perfect Score" tone="locked" unlocked={false} />
                                <BadgeIcon label="7-Day Streak" tone="locked" unlocked={false} />
                            </>
                        )}
                    </div>
                </div>

                <div className="rounded-[28px] bg-white p-8 shadow">
                    <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                        June Summary Scorecard
                    </h3>

                    <p className="mt-4 text-[16px] text-[#5A5A5A]">
                        ● Rating: {student.reportScore >= 80 ? "Good" : "Fair"}
                    </p>

                    <div className="mt-3 text-[48px] font-extrabold text-black">
                        {student.reportScore}/100
                    </div>

                    <div className="mt-4 h-3 rounded-full bg-gray-200">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#FB50DA] to-[#B75BFF]"
                            style={{ width: `${student.reportScore}%` }}
                        />
                    </div>

                    <p className="mt-3 text-[16px] text-[#5A5A5A]">
                        {student.reportScore > 0 ? "12/26" : "0/26"} lessons completed
                    </p>

                    <button className="mt-8 w-full rounded-full bg-[#E64AF2] px-8 py-3 text-[18px] font-bold text-white shadow-md transition-transform hover:scale-105">
                        View AI Report
                    </button>
                </div>
            </div>
        </section>
    );
}