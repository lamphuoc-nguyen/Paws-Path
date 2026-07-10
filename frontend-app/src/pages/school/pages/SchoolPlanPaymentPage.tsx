import {
    Building2,
    ClipboardList,
} from "lucide-react";

import {
    BankRow,
    PageTitle,
    WhitePanel,
} from "../components/SchoolUI";

export default function SchoolPlanPaymentPage() {
    return (
        <section>
            <PageTitle
                title="Pay for School Plan"
                desc="Complete the bank transfer so the admin can confirm and activate the School Plan."
            />

            <div
                className="
          mt-[58px]
          flex
          h-[75px]
          items-center
          gap-7
          rounded-[20px]
          bg-[#E2F0FF]
          px-6
        "
            >
                <Building2 className="text-gray-500" />

                <div>
                    <h3 className="text-[16px] font-extrabold text-[#0037B8]">
                        Bank Transfer Payment
                    </h3>

                    <p className="text-[16px] text-[#0056FF]">
                        Upload your transfer receipt for verification within 1–2
                        business days.
                    </p>
                </div>
            </div>

            <div className="mt-10 grid grid-cols-[525px_315px] gap-[86px]">
                <WhitePanel className="h-[481px] px-6 py-7">
                    <h2 className="text-[16px] font-extrabold">
                        Bank Transfer Details
                    </h2>

                    <div className="mt-9 space-y-5 text-[16px]">
                        <BankRow
                            label="Bank"
                            value="Vietcombank - CN Ha Noi"
                        />

                        <BankRow
                            label="Account Number"
                            value="0123 456 789"
                            copy
                        />

                        <BankRow
                            label="Account Holder"
                            value="CÔNG TY PAWS&PATH"
                        />

                        <BankRow
                            label="Amount"
                            value="50.000.000đ"
                        />

                        <BankRow
                            label="Transfer Content"
                            value="SCHOOL FPTU"
                            copy
                        />
                    </div>
                </WhitePanel>

                <WhitePanel className="h-[481px] px-4 py-10">
                    <h2 className="text-[16px] font-extrabold">
                        Upload Transfer Receipt
                    </h2>

                    <div
                        className="
              mt-[44px]
              flex
              h-[192px]
              flex-col
              items-center
              justify-center
              rounded-[18px]
              bg-[#FFF0F0]
            "
                    >
                        <ClipboardList size={44} className="text-blue-500" />

                        <h3 className="mt-4 text-[16px] font-extrabold">
                            Drag and drop or choose a file
                        </h3>

                        <p className="mt-4 text-[10px] text-[#A6A6A6]">
                            Supports JPG, PNG, PDF – up to 10MB
                        </p>

                        <button
                            type="button"
                            className="
                mt-5
                h-[31px]
                rounded-full
                border
                bg-white
                px-5
                text-[16px]
                transition
                hover:bg-gray-100
              "
                        >
                            Choose File
                        </button>
                    </div>

                    <label className="mt-6 block text-[10px]">
                        Note (Optional)
                    </label>

                    <input
                        className="
              mt-2
              h-[37px]
              w-full
              rounded-[6px]
              border
              px-4
              text-[10px]
              outline-none
            "
                        placeholder="E.g. Transfer completed at 14:20 – 05/12/2026"
                    />

                    <button
                        type="button"
                        className="
              mt-2
              h-[27px]
              w-full
              rounded-full
              bg-[#C2FE47]
              text-[16px]
              font-extrabold
              transition
              hover:brightness-95
            "
                    >
                        Confirm Payment
                    </button>
                </WhitePanel>
            </div>
        </section>
    );
}