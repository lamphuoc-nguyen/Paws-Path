import { FileSpreadsheet, Plus } from "lucide-react";

import { teachers } from "../schoolData";

import {
    PageTitle,
    StatusPill,
    WhitePanel,
} from "../components/SchoolUI";

export default function TeacherManagementPage() {
    return (
        <section>
            <PageTitle
                title="Teacher Management"
                desc="Add teachers, assign classes, and monitor account status."
            />

            <WhitePanel className="mt-10 px-4 py-7">
                <h3 className="text-[16px] font-extrabold">
                    Search Teachers
                </h3>

                <div className="mt-5 flex gap-5">
                    <input
                        className="
              h-[67px]
              flex-1
              rounded-[20px]
              border
              px-6
              text-[16px]
              outline-none
              placeholder:text-[#A6A6A6]
            "
                        placeholder="Search by name or email..."
                    />

                    <button
                        type="button"
                        className="
              h-[67px]
              w-[190px]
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
                        Add Teacher
                    </button>
                </div>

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
                        {teachers.map((teacher) => (
                            <tr key={teacher.email} className="h-[44px]">
                                <td>{teacher.name}</td>
                                <td>{teacher.email}</td>
                                <td>{teacher.assigned}</td>

                                <td>
                                    <StatusPill status={teacher.status} />
                                </td>

                                <td>
                                    <button
                                        type="button"
                                        className="
                      h-[30px]
                      rounded-full
                      border
                      px-5
                      transition
                      hover:border-[#0037B8]
                      hover:text-[#0037B8]
                    "
                                    >
                                        Edit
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

                <div
                    className="
            mt-[68px]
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
                        Upload File Excel
                    </h3>

                    <p className="mt-3 text-[16px] text-[#A6A6A6]">
                        Teacher List (.xlsx)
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
              transition
              hover:bg-gray-100
            "
                    >
                        Choose File
                    </button>
                </div>
            </WhitePanel>
        </section>
    );
}