import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
    ChevronLeft,
    FileSpreadsheet,
    Search,
} from "lucide-react";

import type {
    ClassAccountRow,
    ClassCreatePayload,
    CourseView,
    GradeGroup,
    SchoolTeacher,
    SchoolClass,
} from "../schoolTypes";

import {
    QrPlaceholder,
    TextField,
    WhitePanel,
} from "../components/SchoolUI";

type CoursesPageProps = {
    courseView: CourseView;
    setCourseView: (view: CourseView) => void;
    gradeGroups: GradeGroup[];
    teachers: SchoolTeacher[];
    recentClassAccounts: ClassAccountRow[];
    onCreateClass: (payload: ClassCreatePayload) => Promise<void>;
};

export default function CoursesPage({
    courseView,
    setCourseView,
    gradeGroups,
    teachers,
    recentClassAccounts,
    onCreateClass,
}: CoursesPageProps) {
    const [form, setForm] = useState<ClassCreatePayload>({
        grade: "GRADE 6",
        className: "Class 6D",
        teacherId: teachers[0]?.id ?? "",
    });

    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);

    const selectedTeacherName = useMemo(() => {
        return (
            teachers.find((teacher) => teacher.id === form.teacherId)?.name ||
            teachers[0]?.name ||
            "Nguyen Thi Lan"
        );
    }, [teachers, form.teacherId]);

    async function handleCreateClass() {
        setError("");
        setCreating(true);

        try {
            await onCreateClass(form);
            setCourseView("create-step-3");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create class.");
        } finally {
            setCreating(false);
        }
    }

    if (courseView === "create-step-1") {
        return (
            <CreateClassStepOne
                form={form}
                setForm={setForm}
                teachers={teachers}
                error={error}
                setCourseView={setCourseView}
            />
        );
    }

    if (courseView === "create-step-2") {
        return (
            <CreateClassStepTwo
                form={form}
                setForm={setForm}
                teachers={teachers}
                selectedTeacherName={selectedTeacherName}
                error={error}
                creating={creating}
                onCreateClass={handleCreateClass}
                setCourseView={setCourseView}
            />
        );
    }

    if (courseView === "create-step-3") {
        return (
            <CreateClassStepThree
                accounts={recentClassAccounts}
                setCourseView={setCourseView}
            />
        );
    }

    return (
        <ClassroomManagementPage
            gradeGroups={gradeGroups}
            teachers={teachers}
            setCourseView={setCourseView}
        />
    );
}

/* =========================
   CLASSROOM MANAGEMENT
========================= */

function ClassroomManagementPage({
    gradeGroups,
    teachers,
    setCourseView,
}: {
    gradeGroups: GradeGroup[];
    teachers: SchoolTeacher[];
    setCourseView: (view: CourseView) => void;
}) {
    const [keyword, setKeyword] = useState("");
    const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);

    const filteredGroups = gradeGroups.map((group) => ({
        ...group,
        classes: group.classes.filter((classItem) =>
            classItem.name.toLowerCase().includes(keyword.toLowerCase())
        ),
    }));

    return (
        <section>
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-[40px] font-extrabold text-black">
                        Classroom management
                    </h1>

                    <p className="mt-1 text-[16px] text-[#A6A6A6]">
                        School Plan is Active – Unlimited Students
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setCourseView("create-step-1")}
                    className="h-[58px] rounded-[20px] bg-[#0037B8] px-11 text-[28px] font-normal text-white transition hover:bg-[#002DAC]"
                >
                    + New Class
                </button>
            </div>

            <WhitePanel className="mx-auto mt-10 max-w-[860px] px-8 py-7">
                <div className="flex items-center justify-between">
                    <h2 className="text-[24px] font-normal">
                        Active Classes
                    </h2>

                    <div className="flex h-[30px] w-[357px] items-center rounded-full border border-[#0056FF] px-5">
                        <input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            className="flex-1 bg-transparent text-[16px] outline-none"
                            placeholder="Search Class"
                        />

                        <Search size={22} />
                    </div>
                </div>

                <div className="mt-7 space-y-8">
                    {filteredGroups.map((group) => (
                        <div key={group.grade} className="bg-[#EAF0FF]">
                            <div className="flex h-[30px] items-center justify-between bg-[#090F43] px-5 text-[16px] text-white">
                                <span>{group.grade}</span>
                                <span>{group.classes.length} Class</span>
                            </div>

                            <div className="flex flex-wrap gap-4 px-3 py-[34px]">
                                {group.classes.map((classItem) => (
                                    <button
                                        key={classItem.id}
                                        type="button"
                                        onClick={() => setSelectedClass(classItem)}
                                        className="h-[36px] rounded-[14px] bg-[#0037B8] px-6 text-[16px] text-white transition hover:bg-[#002DAC]"
                                    >
                                        {classItem.name}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => setCourseView("create-step-1")}
                                    className="h-[36px] rounded-[14px] bg-[#7C96DC] px-5 text-[16px] text-white transition hover:bg-[#6582D5]"
                                >
                                    + NEW CLASS
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </WhitePanel>

            {selectedClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-[400px] rounded-[24px] bg-white p-8 shadow-xl">
                        <h3 className="text-[24px] font-extrabold text-[#0037B8]">Class Info</h3>
                        <div className="mt-6 space-y-4 text-[16px]">
                            <p><strong>Class Name:</strong> {selectedClass.name}</p>
                            <p><strong>Grade:</strong> {selectedClass.grade}</p>
                            <p><strong>Students Enrolled:</strong> {selectedClass.studentCount}</p>
                            <p><strong>Teacher:</strong> {teachers.find(t => t.id === selectedClass.teacherId)?.name || 'Not Assigned'}</p>
                        </div>
                        <div className="mt-8 text-right">
                            <button
                                onClick={() => setSelectedClass(null)}
                                className="rounded-[14px] bg-[#EAF0FF] px-6 py-2 font-semibold text-[#0037B8] hover:bg-[#D4E0FF]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

/* =========================
   CREATE CLASS COMMON
========================= */

function CreateClassHeader({
    setCourseView,
}: {
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <button
                type="button"
                onClick={() => setCourseView("list")}
                className="mb-[-34px] ml-12 flex items-center gap-4 text-[16px]"
            >
                <ChevronLeft size={42} />
                <span>Back</span>
            </button>

            <div className="text-center">
                <h1 className="text-[40px] font-extrabold text-[#0037B8]">
                    Create New Class
                </h1>

                <p className="mt-1 text-[16px] text-[#A6A6A6]">
                    Class Info
                </p>
            </div>
        </section>
    );
}

function CreateClassControls({
    form,
    setForm,
    teachers,
    right,
}: {
    form: ClassCreatePayload;
    setForm: (form: ClassCreatePayload) => void;
    teachers: SchoolTeacher[];
    right: ReactNode;
}) {
    return (
        <WhitePanel className="mt-10 px-[46px] py-9">
            <div className="grid grid-cols-[155px_155px_240px_1fr] items-end gap-[30px]">
                <label>
                    <span className="block text-[10px] font-extrabold text-[#0037B8]">
                        GRADE
                    </span>

                    <select
                        value={form.grade}
                        onChange={(event) =>
                            setForm({ ...form, grade: event.target.value })
                        }
                        className="mt-1 h-[30px] w-full rounded-[12px] border border-[#0056FF] bg-transparent px-4 text-[16px] outline-none"
                    >
                        <option>GRADE 6</option>
                        <option>GRADE 7</option>
                        <option>GRADE 8</option>
                        <option>GRADE 9</option>
                    </select>
                </label>

                <TextField
                    label="NAME CLASS"
                    value={form.className}
                    onChange={(value) =>
                        setForm({ ...form, className: value })
                    }
                />

                <label>
                    <span className="block text-[10px] font-extrabold text-[#0037B8]">
                        HOMEROOM TEACHER
                    </span>

                    <select
                        value={form.teacherId}
                        onChange={(event) =>
                            setForm({ ...form, teacherId: event.target.value })
                        }
                        className="mt-1 h-[30px] w-full rounded-[12px] border border-[#0056FF] bg-transparent px-4 text-[16px] outline-none"
                    >
                        {teachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>
                                {teacher.name}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="flex justify-end">
                    {right}
                </div>
            </div>
        </WhitePanel>
    );
}

function UploadStudentsPanel() {
    return (
        <WhitePanel className="mt-4 px-9 py-7">
            <h3 className="text-[16px] font-extrabold">
                Upload the list of students.
            </h3>

            <p className="text-[16px] text-[#A6A6A6]">
                Use an Excel file to invite multiple students at once – accounts
                will be created automatically.
            </p>

            <div className="mt-[66px] flex h-[192px] flex-col items-center justify-center rounded-[18px] bg-[#FFF0F0]">
                <FileSpreadsheet size={40} className="text-green-600" />

                <h3 className="mt-3 text-[24px] font-extrabold">
                    Upload file Excel
                </h3>

                <p className="mt-3 text-[16px] text-[#A6A6A6]">
                    Student List (.xlsx)
                </p>

                <button
                    type="button"
                    className="mt-7 h-[31px] rounded-full border bg-white px-5 text-[16px] font-extrabold transition hover:bg-gray-100"
                >
                    Choose File
                </button>
            </div>
        </WhitePanel>
    );
}

function UploadProgress({
    status,
    percent,
}: {
    status: string;
    percent: number;
}) {
    return (
        <div className="mt-4 rounded-[14px] border border-green-200 bg-[#E5FAED] px-8 py-3">
            <div className="flex items-center gap-4">
                <FileSpreadsheet size={28} className="text-green-700" />

                <div>
                    <div className="text-[16px] font-extrabold">
                        Students_Class_Import.xlsx
                    </div>

                    <div className="text-[10px]">
                        24 MB · 34 lines · {status}
                    </div>
                </div>
            </div>

            <div className="mt-2 h-[6px] rounded-full bg-black/30">
                <div
                    className="h-full rounded-full bg-[#2AB27B]"
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

/* =========================
   STEP 1
========================= */

function CreateClassStepOne({
    form,
    setForm,
    teachers,
    error,
    setCourseView,
}: {
    form: ClassCreatePayload;
    setForm: (form: ClassCreatePayload) => void;
    teachers: SchoolTeacher[];
    error: string;
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <CreateClassControls
                form={form}
                setForm={setForm}
                teachers={teachers}
                right={
                    <div className="flex items-center gap-6">
                        <span className="text-[10px] text-[#8C8C8C]">
                            Create the class
                        </span>

                        <button
                            type="button"
                            onClick={() => setCourseView("create-step-2")}
                            className="h-[30px] w-[164px] rounded-[12px] bg-[#0037B8] text-[16px] text-white transition hover:bg-[#002DAC]"
                        >
                            Continue.
                        </button>
                    </div>
                }
            />

            {error && (
                <p className="mt-4 rounded-xl bg-red-100 px-5 py-3 text-red-700">
                    {error}
                </p>
            )}

            <UploadStudentsPanel />
            <UploadProgress status="Processing" percent={22} />
        </section>
    );
}

/* =========================
   STEP 2
========================= */

function CreateClassStepTwo({
    form,
    setForm,
    teachers,
    selectedTeacherName,
    error,
    creating,
    onCreateClass,
    setCourseView,
}: {
    form: ClassCreatePayload;
    setForm: (form: ClassCreatePayload) => void;
    teachers: SchoolTeacher[];
    selectedTeacherName: string;
    error: string;
    creating: boolean;
    onCreateClass: () => Promise<void>;
    setCourseView: (view: CourseView) => void;
}) {
    const previewStudents = [
        ["Nguyen Van B", "Student", form.className.replace("Class ", ""), "Active"],
        ["Tran Minh Anh", "Student", form.className.replace("Class ", ""), "Active"],
        ["Le Gia Bao", "Student", form.className.replace("Class ", ""), "Active"],
        ["Pham Khanh Linh", "Student", form.className.replace("Class ", ""), "Active"],
    ];

    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <CreateClassControls
                form={form}
                setForm={setForm}
                teachers={teachers}
                right={
                    <div className="flex items-center gap-6">
                        <span className="text-[10px] text-[#8C8C8C]">
                            Teacher: {selectedTeacherName}
                        </span>

                        <button
                            type="button"
                            disabled={creating}
                            onClick={onCreateClass}
                            className="h-[30px] w-[164px] rounded-[12px] bg-[#0037B8] text-[16px] text-white transition hover:bg-[#002DAC] disabled:opacity-60"
                        >
                            {creating ? "Creating..." : "Create Class."}
                        </button>
                    </div>
                }
            />

            {error && (
                <p className="mt-4 rounded-xl bg-red-100 px-5 py-3 text-red-700">
                    {error}
                </p>
            )}

            <UploadStudentsPanel />
            <UploadProgress status="Complete" percent={100} />

            <WhitePanel className="mt-4 px-[46px] py-6">
                <p className="mb-6 text-[16px] text-[#A6A6A6]">
                    Preview data
                </p>

                <table className="w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>ROLE</th>
                            <th>Class</th>
                            <th>STATUS</th>
                            <th />
                        </tr>
                    </thead>

                    <tbody>
                        {previewStudents.map(
                            ([name, role, className, status], index) => (
                                <tr key={`${name}-${index}`} className="h-[44px]">
                                    <td>{name}</td>
                                    <td>{role}</td>
                                    <td>{className}</td>

                                    <td>
                                        <span className="inline-flex h-[30px] w-[160px] items-center justify-center rounded-full bg-[#DFF7E8] text-[#009245]">
                                            {status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            type="button"
                                            className="h-[30px] rounded-full border px-5"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </WhitePanel>
        </section>
    );
}

/* =========================
   STEP 3
========================= */

function CreateClassStepThree({
    accounts,
    setCourseView,
}: {
    accounts: ClassAccountRow[];
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <WhitePanel className="mt-10 px-[56px] py-6">
                <p className="mb-3 text-[16px] text-[#009245]">
                    Class created successfully.
                </p>

                <p className="mb-6 text-[16px] text-[#A6A6A6]">
                    Data Class & Account.
                </p>

                <table className="w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>ROLE</th>
                            <th>Parent Link Code</th>
                            <th>QR Code</th>
                        </tr>
                    </thead>

                    <tbody>
                        {accounts.map((row) => (
                            <tr key={row.id} className="h-[44px]">
                                <td>{row.fullName}</td>
                                <td>{row.role}</td>
                                <td>{row.parentLinkCode}</td>

                                <td>
                                    <QrPlaceholder />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </WhitePanel>

            <div className="mt-7 flex justify-end gap-3">
                <button
                    type="button"
                    onClick={() => setCourseView("list")}
                    className="h-[30px] w-[130px] rounded-full bg-[#0037B8] text-white transition hover:bg-[#002DAC]"
                >
                    Seen Class
                </button>

                <button
                    type="button"
                    className="h-[30px] w-[164px] rounded-full border border-green-300 bg-green-100 text-green-700"
                >
                    Export pdf
                </button>
            </div>
        </section>
    );
}