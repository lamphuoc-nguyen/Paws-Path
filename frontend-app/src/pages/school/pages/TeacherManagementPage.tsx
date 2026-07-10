import { useMemo, useState } from "react";
import { FileSpreadsheet, Plus } from "lucide-react";

import type {
    SchoolTeacher,
    TeacherCreatePayload,
    TeacherStatus,
} from "../schoolTypes";

import {
    PageTitle,
    StatusPill,
    WhitePanel,
} from "../components/SchoolUI";

type TeacherManagementPageProps = {
    teachers: SchoolTeacher[];
    onAddTeacher: (payload: TeacherCreatePayload) => Promise<void>;
    onUpdateTeacherStatus: (
        teacherId: string,
        status: TeacherStatus
    ) => Promise<void>;
};

export default function TeacherManagementPage({
    teachers,
    onAddTeacher,
    onUpdateTeacherStatus,
}: TeacherManagementPageProps) {
    const [keyword, setKeyword] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);

    const [form, setForm] = useState<TeacherCreatePayload>({
        name: "",
        email: "",
        assigned: "Geography – Unassigned",
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const filteredTeachers = useMemo(() => {
        return teachers.filter((teacher) => {
            const text = `${teacher.name} ${teacher.email} ${teacher.assigned}`;
            return text.toLowerCase().includes(keyword.toLowerCase());
        });
    }, [teachers, keyword]);

    async function handleAddTeacher() {
        setMessage("");
        setError("");

        try {
            await onAddTeacher(form);

            setForm({
                name: "",
                email: "",
                assigned: "Geography – Unassigned",
            });

            setShowAddForm(false);
            setMessage("Thêm giáo viên thành công.");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Thêm giáo viên thất bại.");
        }
    }

    async function handleToggleStatus(teacher: SchoolTeacher) {
        const nextStatus: TeacherStatus =
            teacher.status === "Active" ? "Not Activated" : "Active";

        setMessage("");
        setError("");

        try {
            await onUpdateTeacherStatus(teacher.id, nextStatus);
            setMessage("Cập nhật trạng thái giáo viên thành công.");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Cập nhật thất bại.");
        }
    }

    return (
        <section>
            <PageTitle
                title="Teacher Management"
                desc="Add teachers, assign classes, and monitor account status."
            />

            {message && (
                <p className="mt-5 rounded-xl bg-green-100 px-5 py-3 text-green-700">
                    {message}
                </p>
            )}

            {error && (
                <p className="mt-5 rounded-xl bg-red-100 px-5 py-3 text-red-700">
                    {error}
                </p>
            )}

            <WhitePanel className="mt-10 px-4 py-7">
                <h3 className="text-[16px] font-extrabold">
                    Search Teachers
                </h3>

                <div className="mt-5 flex gap-5">
                    <input
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        className="h-[67px] flex-1 rounded-[20px] border px-6 text-[16px] outline-none placeholder:text-[#A6A6A6]"
                        placeholder="Search by name or email..."
                    />

                    <button
                        type="button"
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="h-[67px] w-[190px] rounded-[20px] border text-[16px] text-[#A6A6A6] transition hover:border-[#0037B8] hover:text-[#0037B8]"
                    >
                        <Plus className="mr-2 inline text-[#7B4EF6]" />
                        Add Teacher
                    </button>
                </div>

                {showAddForm && (
                    <div className="mt-6 grid grid-cols-[1fr_1fr_1fr_160px] gap-4">
                        <input
                            value={form.name}
                            onChange={(event) =>
                                setForm({ ...form, name: event.target.value })
                            }
                            placeholder="Full name"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <input
                            value={form.email}
                            onChange={(event) =>
                                setForm({ ...form, email: event.target.value })
                            }
                            placeholder="Email"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <input
                            value={form.assigned}
                            onChange={(event) =>
                                setForm({ ...form, assigned: event.target.value })
                            }
                            placeholder="Assigned class"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <button
                            type="button"
                            onClick={handleAddTeacher}
                            className="h-[48px] rounded-[14px] bg-[#0037B8] text-white"
                        >
                            Save
                        </button>
                    </div>
                )}

                <table className="mt-5 w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>EMAIL</th>
                            <th>Assigned Subject / Class</th>
                            <th>STATUS</th>
                            <th />
                        </tr>
                    </thead>

                    <tbody>
                        {filteredTeachers.map((teacher) => (
                            <tr key={teacher.id} className="h-[44px]">
                                <td>{teacher.name}</td>
                                <td>{teacher.email}</td>
                                <td>{teacher.assigned}</td>

                                <td>
                                    <StatusPill status={teacher.status} />
                                </td>

                                <td>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleStatus(teacher)}
                                        className="h-[30px] rounded-full border px-5 transition hover:border-[#0037B8] hover:text-[#0037B8]"
                                    >
                                        Toggle
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </WhitePanel>

            <WhitePanel className="mt-10 px-4 py-7">
                <h3 className="text-[16px] font-extrabold">
                    Bulk add teachers
                </h3>

                <p className="text-[16px] text-[#A6A6A6]">
                    Use an Excel file to invite multiple teachers at once – accounts
                    will be created automatically.
                </p>

                <div className="mt-[68px] flex h-[192px] flex-col items-center justify-center rounded-[18px] bg-[#FFF0F0]">
                    <FileSpreadsheet size={40} className="text-green-600" />

                    <h3 className="mt-3 text-[24px] font-extrabold">
                        Upload File Excel
                    </h3>

                    <p className="mt-3 text-[16px] text-[#A6A6A6]">
                        Teacher List (.xlsx)
                    </p>

                    <button
                        type="button"
                        className="mt-7 h-[31px] rounded-full border bg-white px-5 text-[16px] font-extrabold transition hover:bg-gray-100"
                    >
                        Choose File
                    </button>
                </div>
            </WhitePanel>
        </section>
    );
}