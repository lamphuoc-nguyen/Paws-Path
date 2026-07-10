import { Plus } from "lucide-react";

import { students } from "../schoolData";

import {
    MetricCard,
    PageTitle,
    WhitePanel,
} from "../components/SchoolUI";

export default function StudentManagementPage() {
    return (
        <section>
            <PageTitle
                title="Student Management"
                desc="A comprehensive list of all students, parent connection status, and subscription plans."
            />

            <WhitePanel className="mt-14 px-4 py-7">
                <div className="grid grid-cols-[1fr_180px_165px] gap-6">
                    <div>
                        <label className="text-[16px] font-extrabold">
                            Search Student
                        </label>

                        <input
                            className="
                mt-4
                h-[67px]
                w-full
                rounded-[20px]
                border
                px-6
                text-[16px]
                outline-none
                placeholder:text-[#A6A6A6]
              "
                            placeholder="Search by name or class"
                        />
                    </div>

                    <div>
                        <label className="text-[16px] font-extrabold">
                            Class
                        </label>

                        <select
                            className="
                mt-4
                h-[67px]
                w-full
                rounded-[20px]
                border
                px-5
                text-[#A6A6A6]
                outline-none
              "
                        >
                            <option>All Classes</option>
                            <option>6A</option>
                            <option>7A</option>
                            <option>8A</option>
                            <option>9A</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        className="
              mt-[36px]
              h-[67px]
              rounded-[20px]
              border
              text-[16px]
              text-[#A6A6A6]
              transition
              hover:border-[#0037B8]
              hover:text-[#0037B8]
            "
                    >
                        <Plus className="mr-2 inline text-[#7B4EF6]" />
                        Add Student
                    </button>
                </div>

                <table className="mt-5 w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>CLASS</th>
                            <th>LINKED PARENTS</th>
                            <th>RECENT ACTIVITY</th>
                        </tr>
                    </thead>

                    <tbody>
                        {students.map((student) => (
                            <tr key={student.name} className="h-[40px]">
                                <td>{student.name}</td>
                                <td>{student.className}</td>
                                <td>{student.parent}</td>
                                <td>{student.recent}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </WhitePanel>

            <div className="mt-14 grid grid-cols-3 gap-5">
                <MetricCard title="Total Students" value="482" />

                <MetricCard
                    title="Linked Parents"
                    value="356"
                    note="74% of all students"
                />

                <MetricCard
                    title="Premium Active"
                    value="128"
                    note="27% of all students"
                />
            </div>
        </section>
    );
}