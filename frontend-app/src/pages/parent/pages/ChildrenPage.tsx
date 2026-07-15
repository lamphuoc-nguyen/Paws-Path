import { useState } from "react";

import type { ParentStudent, PlanId } from "../parentTypes";
import { StudentFollowCard } from "../components/ParentUI";

type ChildrenPageProps = {
    students: ParentStudent[];
    onUpgrade: (studentId: string, planId?: Exclude<PlanId, "free">) => void;
    onViewReport: (studentId: string) => void;
    onLinkStudent: (username: string, inviteCode: string) => Promise<void>;
    onCreateStudent: (fullName: string, birthYear: number, username?: string) => Promise<void>;
};

export default function ChildrenPage({
    students,
    onUpgrade,
    onViewReport,
    onLinkStudent,
    onCreateStudent,
}: ChildrenPageProps) {
    const [activeTab, setActiveTab] = useState<"create" | "link">("create");
    
    // Create state
    const [fullName, setFullName] = useState("");
    const [createUsername, setCreateUsername] = useState("");
    const [birthYear, setBirthYear] = useState("");

    // Link state
    const [username, setUsername] = useState("");
    const [inviteCode, setInviteCode] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLinkStudent() {
        setMessage("");
        setLoading(true);

        try {
            await onLinkStudent(username, inviteCode);
            setUsername("");
            setInviteCode("");
            setMessage("Student linked successfully.");
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Failed to link student.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateStudent() {
        setMessage("");
        setLoading(true);

        try {
            await onCreateStudent(fullName, parseInt(birthYear), createUsername);
            setFullName("");
            setBirthYear("");
            setCreateUsername("");
            setMessage("Student account created successfully.");
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Failed to create student.");
        } finally {
            setLoading(false);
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
                        username={student.username}
                        subscription={student.subscription}
                        onUpgrade={() => onUpgrade(student.id, "monthly")}
                        onViewReport={() => onViewReport(student.id)}
                    />
                ))}

                <div className="w-[610px] rounded-[28px] bg-white p-9 shadow-[0_6px_12px_rgba(0,0,0,0.25)]">
                    <h3 className="text-[26px] font-medium text-black">
                        Add more students
                    </h3>

                    <div className="mt-4 mb-6 flex gap-6 border-b pb-4">
                        <button
                            type="button"
                            onClick={() => { setActiveTab("create"); setMessage(""); }}
                            className={`text-[18px] font-medium ${activeTab === "create" ? "text-[#002DAC] border-b-2 border-[#002DAC]" : "text-gray-500"}`}
                        >
                            Create New Child
                        </button>
                        <button
                            type="button"
                            onClick={() => { setActiveTab("link"); setMessage(""); }}
                            className={`text-[18px] font-medium ${activeTab === "link" ? "text-[#002DAC] border-b-2 border-[#002DAC]" : "text-gray-500"}`}
                        >
                            Link Existing
                        </button>
                    </div>

                    {activeTab === "create" && (
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-4">
                                <input
                                    value={fullName}
                                    onChange={(event) => setFullName(event.target.value)}
                                    placeholder="Full Name (e.g. Nguyen Van A)"
                                    className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                                />
                                <input
                                    value={createUsername}
                                    onChange={(event) => setCreateUsername(event.target.value)}
                                    placeholder="Username (optional)"
                                    className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                                />
                            </div>
                            <div className="flex gap-4">
                                <input
                                    value={birthYear}
                                    type="number"
                                    onChange={(event) => setBirthYear(event.target.value)}
                                    placeholder="Birth Year (e.g. 2015)"
                                    className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                                />

                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={handleCreateStudent}
                                    className="h-[50px] w-[170px] rounded-full bg-gradient-to-r from-[#3EA7FE] to-[#1455E2] text-white disabled:opacity-60"
                                >
                                    {loading ? "Creating..." : "Create"}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === "link" && (
                        <div className="flex flex-col gap-4">
                            <input
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                placeholder="Student Username"
                                className="h-[50px] w-full rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                            />
                            <div className="flex gap-4">
                                <input
                                    value={inviteCode}
                                    onChange={(event) => setInviteCode(event.target.value)}
                                    placeholder="Invite code"
                                    className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                                />

                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={handleLinkStudent}
                                    className="h-[50px] w-[170px] rounded-full bg-gradient-to-r from-[#3EA7FE] to-[#1455E2] text-white disabled:opacity-60"
                                >
                                    {loading ? "Linking..." : "Link"}
                                </button>
                            </div>
                        </div>
                    )}

                    {message && (
                        <p className="mt-4 text-[15px] font-semibold text-[#002DAC]">
                            {message}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}