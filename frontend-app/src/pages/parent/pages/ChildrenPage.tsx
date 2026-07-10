import { useState } from "react";

import type { ParentStudent, PlanId } from "../parentTypes";
import { StudentFollowCard } from "../components/ParentUI";

type ChildrenPageProps = {
    students: ParentStudent[];
    onUpgrade: (studentId: string, planId?: Exclude<PlanId, "free">) => void;
    onViewReport: (studentId: string) => void;
    onLinkStudent: (inviteCode: string) => Promise<void>;
};

export default function ChildrenPage({
    students,
    onUpgrade,
    onViewReport,
    onLinkStudent,
}: ChildrenPageProps) {
    const [inviteCode, setInviteCode] = useState("");
    const [message, setMessage] = useState("");
    const [linking, setLinking] = useState(false);

    async function handleLinkStudent() {
        setMessage("");
        setLinking(true);

        try {
            await onLinkStudent(inviteCode);
            setInviteCode("");
            setMessage("Liên kết học sinh thành công.");
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Liên kết thất bại.");
        } finally {
            setLinking(false);
        }
    }

    return (
        <section className="mt-14 rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] px-16 py-12">
            <h2 className="text-[28px] font-medium text-white">
                List of students you are following
            </h2>

            <div className="mt-10 space-y-10">
                {students.map((student) => (
                    <StudentFollowCard
                        key={student.id}
                        statusTitle={student.statusTitle}
                        avatar={student.avatarText}
                        name={student.name}
                        subscription={student.subscription}
                        onUpgrade={() => onUpgrade(student.id, "monthly")}
                        onViewReport={() => onViewReport(student.id)}
                    />
                ))}

                <div className="w-[610px] rounded-[28px] bg-white p-9 shadow-[0_6px_12px_rgba(0,0,0,0.25)]">
                    <h3 className="text-[26px] font-medium text-black">
                        Add more students
                    </h3>

                    <div className="mt-5 flex gap-4">
                        <input
                            value={inviteCode}
                            onChange={(event) => setInviteCode(event.target.value)}
                            placeholder="Invite code"
                            className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                        />

                        <button
                            type="button"
                            disabled={linking}
                            onClick={handleLinkStudent}
                            className="h-[50px] w-[170px] rounded-full bg-gradient-to-r from-[#3EA7FE] to-[#1455E2] text-white disabled:opacity-60"
                        >
                            {linking ? "Linking..." : "Link"}
                        </button>
                    </div>

                    <p className="mt-4 text-[14px] text-gray-600">
                        Test code: <b>PP-6D-034</b> hoặc <b>PP-8C-999</b>
                    </p>

                    {message && (
                        <p className="mt-3 text-[15px] font-semibold text-[#002DAC]">
                            {message}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}