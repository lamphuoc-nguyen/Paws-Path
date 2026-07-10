import { useState } from "react";
import {
    Building2,
    ClipboardList,
} from "lucide-react";

import type {
    SchoolBilling,
    SchoolPaymentPayload,
} from "../schoolTypes";

import {
    BankRow,
    PageTitle,
    WhitePanel,
} from "../components/SchoolUI";

type SchoolPlanPaymentPageProps = {
    billing: SchoolBilling;
    onConfirmPayment: (
        payload: SchoolPaymentPayload
    ) => Promise<void>;
};

export default function SchoolPlanPaymentPage({
    billing,
    onConfirmPayment,
}: SchoolPlanPaymentPageProps) {
    const [receiptFileName, setReceiptFileName] = useState("");
    const [note, setNote] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleConfirmPayment() {
        setMessage("");
        setError("");
        setSubmitting(true);

        try {
            await onConfirmPayment({
                receiptFileName,
                note,
            });

            setMessage(
                "Đã gửi biên lai thanh toán. Trạng thái đang chờ admin xác nhận."
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gửi thanh toán thất bại."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section>
            <PageTitle
                title="Pay for School Plan"
                desc="Complete the bank transfer so the admin can confirm and activate the School Plan."
            />

            <div className="mt-5 rounded-[18px] border border-[#0037B8]/20 bg-white px-6 py-4">
                <p className="text-[16px] text-black">
                    Current Plan:{" "}
                    <b className="text-[#0037B8]">{billing.currentPlan}</b>
                </p>

                <p className="mt-1 text-[16px] text-black">
                    Status:{" "}
                    <span
                        className={`rounded-full px-4 py-1 ${billing.status === "Active"
                                ? "bg-[#DFF7E8] text-[#009245]"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                    >
                        {billing.status}
                    </span>
                </p>

                <p className="mt-1 text-[16px] text-black">
                    Next Renewal: <b>{billing.nextRenewal}</b>
                </p>
            </div>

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

            <div className="mt-[38px] flex h-[75px] items-center gap-7 rounded-[20px] bg-[#E2F0FF] px-6">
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

                    <label className="mt-[44px] flex h-[192px] cursor-pointer flex-col items-center justify-center rounded-[18px] bg-[#FFF0F0]">
                        <ClipboardList size={44} className="text-blue-500" />

                        <h3 className="mt-4 text-center text-[16px] font-extrabold">
                            Drag and drop or choose a file
                        </h3>

                        <p className="mt-4 text-[10px] text-[#A6A6A6]">
                            Supports JPG, PNG, PDF – up to 10MB
                        </p>

                        <span className="mt-5 rounded-full border bg-white px-5 py-1 text-[16px] transition hover:bg-gray-100">
                            Choose File
                        </span>

                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            className="hidden"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                setReceiptFileName(file?.name ?? "");
                            }}
                        />
                    </label>

                    {receiptFileName && (
                        <p className="mt-3 truncate text-[12px] text-[#0037B8]">
                            Selected: {receiptFileName}
                        </p>
                    )}

                    <label className="mt-4 block text-[10px]">
                        Note (Optional)
                    </label>

                    <input
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        className="mt-2 h-[37px] w-full rounded-[6px] border px-4 text-[10px] outline-none"
                        placeholder="E.g. Transfer completed at 14:20 – 05/12/2026"
                    />

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmPayment}
                        className="mt-3 h-[27px] w-full rounded-full bg-[#C2FE47] text-[16px] font-extrabold transition hover:brightness-95 disabled:opacity-60"
                    >
                        {submitting ? "Sending..." : "Confirm Payment"}
                    </button>
                </WhitePanel>
            </div>
        </section>
    );
}