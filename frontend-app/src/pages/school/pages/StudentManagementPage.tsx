import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import type {
    GradeGroup,
    SchoolStudent,
    StudentCreatePayload,
    StudentCreateResponse,
} from "../schoolTypes";

import {
    MetricCard,
    PageTitle,
    WhitePanel,
} from "../components/SchoolUI";

type StudentManagementPageProps = {
    students: SchoolStudent[];
    gradeGroups: GradeGroup[];
    onAddStudent: (payload: StudentCreatePayload) => Promise<StudentCreateResponse>;
};

export default function StudentManagementPage({
    students,
    gradeGroups,
    onAddStudent,
}: StudentManagementPageProps) {
    const [keyword, setKeyword] = useState("");
    const [classFilter, setClassFilter] = useState("All Classes");
    const [showAddForm, setShowAddForm] = useState(false);

    const defaultClassName = gradeGroups[0]?.classes[0]?.name || "";

    const [form, setForm] = useState<StudentCreatePayload>({
        name: "",
        className: defaultClassName,
        birthYear: new Date().getFullYear() - 11,
        linkedParent: "Not linked",
    });

    // Sync if defaultClassName changes and current className is empty or not in the list
    useMemo(() => {
        const allClassNames = gradeGroups.flatMap((g) => g.classes).map((c) => c.name);
        if (!allClassNames.includes(form.className) && defaultClassName) {
            setForm((prev) => ({ ...prev, className: defaultClassName }));
        }
    }, [gradeGroups, defaultClassName]);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const classOptions = useMemo(() => {
        const uniqueClasses = Array.from(
            new Set(students.map((student) => student.className))
        );

        return ["All Classes", ...uniqueClasses];
    }, [students]);

    const filteredStudents = useMemo(() => {
        return students.filter((student) => {
            const text = `${student.name} ${student.className} ${student.linkedParent}`;

            const matchKeyword = text
                .toLowerCase()
                .includes(keyword.toLowerCase());

            const matchClass =
                classFilter === "All Classes" ||
                student.className === classFilter;

            return matchKeyword && matchClass;
        });
    }, [students, keyword, classFilter]);

    const linkedParentCount = students.filter(
        (student) => student.linkedParent !== "Not linked"
    ).length;

    const activeStudentCount = students.filter(
        (student) => student.status === "Active"
    ).length;

    async function handleAddStudent() {
        setMessage("");
        setError("");

        try {
            const res = await onAddStudent(form);

            setForm({
                name: "",
                className: defaultClassName,
                birthYear: new Date().getFullYear() - 11,
                linkedParent: "Not linked",
            });

            setShowAddForm(false);
            setMessage(`Student added successfully! Username: ${res.student.username}, Password: ${res.student.temporaryPassword}`);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to add student."
            );
        }
    }

    return (
        <section>
            <PageTitle
                title="Student Management"
                desc="A comprehensive list of all students, parent connection status, and subscription plans."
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

            <WhitePanel className="mt-14 px-4 py-7">
                <div className="grid grid-cols-[1fr_180px_165px] gap-6">
                    <div>
                        <label className="text-[16px] font-extrabold">
                            Search Student
                        </label>

                        <input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            className="mt-4 h-[67px] w-full rounded-[20px] border px-6 text-[16px] outline-none placeholder:text-[#A6A6A6]"
                            placeholder="Search by name, class or parent"
                        />
                    </div>

                    <div>
                        <label className="text-[16px] font-extrabold">
                            Class
                        </label>

                        <select
                            value={classFilter}
                            onChange={(event) => setClassFilter(event.target.value)}
                            className="mt-4 h-[67px] w-full rounded-[20px] border px-5 text-[#A6A6A6] outline-none"
                        >
                            {classOptions.map((className) => (
                                <option key={className}>{className}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="mt-[36px] h-[67px] rounded-[20px] border text-[16px] text-[#A6A6A6] transition hover:border-[#0037B8] hover:text-[#0037B8]"
                    >
                        <Plus className="mr-2 inline text-[#7B4EF6]" />
                        Add Student
                    </button>
                </div>

                {showAddForm && (
                    <div className="mt-6 grid grid-cols-[1fr_120px_120px_1fr_150px] gap-4">
                        <input
                            value={form.name}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    name: event.target.value,
                                })
                            }
                            placeholder="Student full name"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <select
                            value={form.className}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    className: event.target.value,
                                })
                            }
                            className="h-[48px] rounded-[14px] border px-4 outline-none bg-transparent"
                        >
                            {gradeGroups.flatMap((g) => g.classes).map((c) => (
                                <option key={c.id} value={c.name}>
                                    {c.name}
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            value={form.birthYear}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    birthYear: parseInt(event.target.value) || (new Date().getFullYear() - 11),
                                })
                            }
                            placeholder="Birth year"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <input
                            value={form.linkedParent}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    linkedParent: event.target.value,
                                })
                            }
                            placeholder="Linked parent"
                            className="h-[48px] rounded-[14px] border px-4 outline-none"
                        />

                        <button
                            type="button"
                            onClick={handleAddStudent}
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
                            <th>USERNAME</th>
                            <th>CLASS</th>
                            <th>LINKED PARENTS</th>
                            <th>RECENT ACTIVITY</th>
                            <th>STATUS</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredStudents.map((student) => (
                            <tr key={student.id} className="h-[40px]">
                                <td>{student.name}</td>
                                <td className="text-gray-500">{student.username}</td>
                                <td>{student.className}</td>
                                <td>{student.linkedParent}</td>
                                <td>{student.recentActivity}</td>
                                <td>
                                    <span className="rounded-full bg-[#DFF7E8] px-4 py-1 text-[#009245]">
                                        {student.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </WhitePanel>

            <div className="mt-14 grid grid-cols-3 gap-5">
                <MetricCard
                    title="Total Students"
                    value={String(students.length)}
                />

                <MetricCard
                    title="Linked Parents"
                    value={String(linkedParentCount)}
                    note={`${Math.round(
                        (linkedParentCount / Math.max(students.length, 1)) * 100
                    )}% of all students`}
                />

                <MetricCard
                    title="Active Students"
                    value={String(activeStudentCount)}
                    note={`${Math.round(
                        (activeStudentCount / Math.max(students.length, 1)) * 100
                    )}% of all students`}
                />
            </div>
        </section>
    );
}