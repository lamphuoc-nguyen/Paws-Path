import {
    BillingRow,
    PageTitle,
    ProfileInput,
    ToggleSwitch,
    WhitePanel,
} from "../components/SchoolUI";

export default function SchoolProfilePage() {
    return (
        <section>
            <PageTitle
                title="School Profile & Settings"
                desc="Manage school details, billing, and administrator roles."
            />

            <div className="mt-[46px] grid grid-cols-[420px_420px] gap-[85px]">
                <WhitePanel className="px-4 py-7">
                    <h2 className="text-[24px] font-extrabold">
                        School Details
                    </h2>

                    <ProfileInput
                        label="School Name"
                        value="FPT University"
                    />

                    <ProfileInput
                        label="School Email Address"
                        value="contact@fpt.edu.vn"
                    />

                    <ProfileInput
                        label="School Address"
                        value="Ho Chi Minh City"
                    />

                    <ProfileInput
                        label="Contact Person"
                        value="President of FPT University"
                    />

                    <ProfileInput
                        label="Phone"
                        value="0123 456 789"
                    />

                    <button
                        type="button"
                        className="
              mt-2
              h-[30px]
              rounded-full
              bg-[#2E88F5]
              px-5
              text-[16px]
              text-white
              transition
              hover:bg-[#1D73DB]
            "
                    >
                        Save Changes
                    </button>
                </WhitePanel>

                <WhitePanel className="px-4 py-7">
                    <h2 className="text-[24px] font-extrabold">
                        Plan & Billing
                    </h2>

                    <div className="mt-7 space-y-8 text-[16px]">
                        <BillingRow
                            label="Current Plan"
                            value={
                                <span className="rounded-full bg-[#C2FE47] px-4 py-2 text-green-700">
                                    SCHOOL - Active
                                </span>
                            }
                        />

                        <BillingRow
                            label="Next Renewal"
                            value="05/12/2027"
                        />

                        <BillingRow
                            label="Auto-Renewal"
                            value={<ToggleSwitch />}
                        />
                    </div>

                    <button
                        type="button"
                        className="
              mt-5
              h-[30px]
              rounded-full
              border
              border-black
              px-5
              text-[16px]
              font-extrabold
              transition
              hover:bg-black
              hover:text-white
            "
                    >
                        View Billing Details
                    </button>
                </WhitePanel>
            </div>

            <WhitePanel className="mt-8 px-4 py-7">
                <h2 className="text-[16px] font-extrabold">
                    School Admin
                </h2>

                <table className="mt-5 w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>EMAIL</th>
                            <th>ROLE</th>
                            <th />
                        </tr>
                    </thead>

                    <tbody>
                        <tr className="h-[30px]">
                            <td>President of FPT University</td>
                            <td>president.fpt@fpt.edu.vn</td>
                            <td>Owner</td>
                            <td>------</td>
                        </tr>

                        <tr className="h-[30px]">
                            <td>Bach Thi Mai</td>
                            <td>maibach.accountant@fpt.edu.vn</td>
                            <td>Accountant</td>

                            <td>
                                <button
                                    type="button"
                                    className="
                    h-[30px]
                    rounded-full
                    border
                    border-black
                    px-7
                    transition
                    hover:bg-black
                    hover:text-white
                  "
                                >
                                    Remove Access
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </WhitePanel>
        </section>
    );
}