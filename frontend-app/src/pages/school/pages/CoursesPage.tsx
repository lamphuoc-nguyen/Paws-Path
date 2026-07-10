import type { ReactNode } from "react";
import {
    ChevronLeft,
    FileSpreadsheet,
    Search,
} from "lucide-react";

import type { CourseView } from "../schoolTypes";

import {
    classAccountRows,
    grades,
    previewStudents,
} from "../schoolData";

import {
    FormSelect,
    QrPlaceholder,
    TextField,
    WhitePanel,
} from "../components/SchoolUI";

type CoursesPageProps = {
    courseView: CourseView;
    setCourseView: (view: CourseView) => void;
};

export default function CoursesPage({
    courseView,
    setCourseView,
}: CoursesPageProps) {
    if (courseView === "create-step-1") {
        return <CreateClassStepOne setCourseView={setCourseView} />;
    }

    if (courseView === "create-step-2") {
        return <CreateClassStepTwo setCourseView={setCourseView} />;
    }

    if (courseView === "create-step-3") {
        return <CreateClassStepThree setCourseView={setCourseView} />;
    }

    return <ClassroomManagementPage setCourseView={setCourseView} />;
}

/* =========================
   CLASSROOM MANAGEMENT
========================= */

function ClassroomManagementPage({
    setCourseView,
}: {
    setCourseView: (view: CourseView) => void;
}) {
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
                    className="
            h-[58px]
            rounded-[20px]
            bg-[#0037B8]
            px-11
            text-[28px]
            font-normal
            text-white
            transition
            hover:bg-[#002DAC]
          "
                >
                    + New Class
                </button>
            </div>

            <WhitePanel className="mx-auto mt-10 max-w-[860px] px-8 py-7">
                <div className="flex items-center justify-between">
                    <h2 className="text-[24px] font-normal">
                        Active Classes
                    </h2>

                    <div
                        className="
              flex
              h-[30px]
              w-[357px]
              items-center
              rounded-full
              border
              border-[#0056FF]
              px-5
            "
                    >
                        <input
                            className="flex-1 bg-transparent text-[16px] outline-none"
                            placeholder="Search Class"
                        />

                        <Search size={22} />
                    </div>
                </div>

                <div className="mt-7 space-y-8">
                    {grades.map((grade) => (
                        <div key={grade.grade} className="bg-[#EAF0FF]">
                            <div
                                className="
                  flex
                  h-[30px]
                  items-center
                  justify-between
                  bg-[#090F43]
                  px-5
                  text-[16px]
                  text-white
                "
                            >
                                <span>{grade.grade}</span>
                                <span>{grade.count}</span>
                            </div>

                            <div className="flex flex-wrap gap-4 px-3 py-[34px]">
                                {grade.classes.map((className) => (
                                    <button
                                        key={className}
                                        type="button"
                                        className="
                      h-[36px]
                      rounded-[14px]
                      bg-[#0037B8]
                      px-6
                      text-[16px]
                      text-white
                      transition
                      hover:bg-[#002DAC]
                    "
                                    >
                                        {className}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => setCourseView("create-step-1")}
                                    className="
                    h-[36px]
                    rounded-[14px]
                    bg-[#7C96DC]
                    px-5
                    text-[16px]
                    text-white
                    transition
                    hover:bg-[#6582D5]
                  "
                                >
                                    + NEW CLASS
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </WhitePanel>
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
                <span
                    className="
            block
            h-0
            w-0
            border-y-[18px]
            border-r-[24px]
            border-y-transparent
            border-r-black
          "
                />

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
    right,
}: {
    right: ReactNode;
}) {
    return (
        <WhitePanel className="mt-10 px-[46px] py-9">
            <div
                className="
          grid
          grid-cols-[155px_155px_200px_1fr]
          items-end
          gap-[30px]
        "
            >
                <FormSelect label="GRADE" value="Grade 6" />

                <TextField label="NAME CLASS" value="Class 6D" />

                <FormSelect
                    label="HOMEROOM TEACHER"
                    value="Nguyen Thi Lan"
                />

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

            <div
                className="
          mt-[66px]
          flex
          h-[192px]
          flex-col
          items-center
          justify-center
          rounded-[18px]
          bg-[#FFF0F0]
        "
            >
                <FileSpreadsheet size={40} className="text-green-600" />

                <h3 className="mt-3 text-[24px] font-extrabold">
                    Upload file Excel
                </h3>

                <p className="mt-3 text-[16px] text-[#A6A6A6]">
                    Student List (.xlsx)
                </p>

                <button
                    type="button"
                    className="
            mt-7
            h-[31px]
            rounded-full
            border
            bg-white
            px-5
            text-[16px]
            font-extrabold
          "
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
        <div
            className="
        mt-4
        rounded-[14px]
        border
        border-green-200
        bg-[#E5FAED]
        px-8
        py-3
      "
        >
            <div className="flex items-center gap-4">
                <FileSpreadsheet size={28} className="text-green-700" />

                <div>
                    <div className="text-[16px] font-extrabold">
                        Students_Class 6D_xl.sx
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
    setCourseView,
}: {
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <CreateClassControls
                right={
                    <div className="flex items-center gap-6">
                        <span className="text-[10px] text-[#8C8C8C]">
                            Create the class
                        </span>

                        <button
                            type="button"
                            onClick={() => setCourseView("create-step-2")}
                            className="
                h-[30px]
                w-[164px]
                rounded-[12px]
                bg-[#0037B8]
                text-[16px]
                text-white
                transition
                hover:bg-[#002DAC]
              "
                        >
                            Continue.
                        </button>
                    </div>
                }
            />

            <UploadStudentsPanel />

            <UploadProgress status="Processing" percent={22} />
        </section>
    );
}

/* =========================
   STEP 2
========================= */

function CreateClassStepTwo({
    setCourseView,
}: {
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <CreateClassControls
                right={
                    <div className="flex items-center gap-6">
                        <span className="text-[10px] text-[#8C8C8C]">
                            Import
                        </span>

                        <button
                            type="button"
                            onClick={() => setCourseView("create-step-3")}
                            className="
                h-[30px]
                w-[164px]
                rounded-[12px]
                bg-[#0037B8]
                text-[16px]
                text-white
                transition
                hover:bg-[#002DAC]
              "
                        >
                            Create Class.
                        </button>
                    </div>
                }
            />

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
                                        <span
                                            className="
                        inline-flex
                        h-[30px]
                        w-[160px]
                        items-center
                        justify-center
                        rounded-full
                        bg-[#DFF7E8]
                        text-[#009245]
                      "
                                        >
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
    setCourseView,
}: {
    setCourseView: (view: CourseView) => void;
}) {
    return (
        <section>
            <CreateClassHeader setCourseView={setCourseView} />

            <CreateClassControls
                right={
                    <p className="text-[16px] text-[#009245]">
                        Class created successfully.
                    </p>
                }
            />

            <WhitePanel className="mt-3 px-[56px] py-6">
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
                        {classAccountRows.map(([name, role, code], index) => (
                            <tr key={`${name}-${index}`} className="h-[44px]">
                                <td>{name}</td>
                                <td>{role}</td>
                                <td>{code}</td>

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
                    className="
            h-[30px]
            w-[130px]
            rounded-full
            bg-[#0037B8]
            text-white
            transition
            hover:bg-[#002DAC]
          "
                >
                    Seen Class
                </button>

                <button
                    type="button"
                    className="
            h-[30px]
            w-[164px]
            rounded-full
            border
            border-green-300
            bg-green-100
            text-green-700
          "
                >
                    Export pdf
                </button>
            </div>
        </section>
    );
}