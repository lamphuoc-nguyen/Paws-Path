import { useState } from "react";

import type {
    ParentStudent,
    PaymentPayload,
    Plan,
    PlanId,
    SubscriptionView,
} from "../parentTypes";

import {
    LabelInput,
    PaymentButton,
    PaymentTitleIcon,
    PlanCard,
    PremiumStudentCard,
    SummaryRow,
} from "../components/ParentUI";

type SubscriptionPageProps = {
    view: SubscriptionView;
    students: ParentStudent[];
    plans: Plan[];
    selectedStudent?: ParentStudent;
    selectedPlan?: Plan;
    selectedPlanId: Exclude<PlanId, "free">;
    setView: (view: SubscriptionView) => void;
    onStartPayment: (
        studentId: string,
        planId: Exclude<PlanId, "free">
    ) => void;
    onConfirmPayment: (payload: PaymentPayload) => Promise<void>;
};

export default function SubscriptionPage({
    view,
    students,
    plans,
    selectedStudent,
    selectedPlan,
    selectedPlanId,
    setView,
    onStartPayment,
    onConfirmPayment,
}: SubscriptionPageProps) {
    if (view === "payment-month" || view === "payment-year") {
        return (
            <PaymentPage
                selectedStudent={selectedStudent!}
                selectedPlan={selectedPlan}
                selectedPlanId={selectedPlanId}
                onConfirmPayment={onConfirmPayment}
                onBack={() => setView("plans")}
            />
        );
    }

    if (view === "success-month" || view === "success-year") {
        return (
            <PaymentSuccessPage
                selectedStudent={selectedStudent!}
                selectedPlan={selectedPlan}
                selectedPlanId={selectedPlanId}
                onBack={() => setView("plans")}
            />
        );
    }

    return (
        <SubscriptionPlansPage
            students={students}
            plans={plans}
            onStartPayment={onStartPayment}
        />
    );
}

/* =========================
   PLANS PAGE
========================= */

function SubscriptionPlansPage({
    students,
    plans,
    onStartPayment,
}: {
    students: ParentStudent[];
    plans: Plan[];
    onStartPayment: (
        studentId: string,
        planId: Exclude<PlanId, "free">
    ) => void;
}) {
    const freeStudent = students.find(
        (student) => student.subscription === "free"
    );

    const premiumStudent = students.find(
        (student) => student.subscription === "premium"
    );

    return (
        <section className="mt-14">
            <div className="space-y-8">
                {freeStudent && (
                    <PremiumStudentCard
                        title="Account needs upgrading"
                        avatar={freeStudent.avatarText}
                        name={freeStudent.name}
                        username={freeStudent.username}
                        premium={false}
                        onBuy={() => onStartPayment(freeStudent.id, "monthly")}
                    />
                )}

                {premiumStudent && (
                    <PremiumStudentCard
                        title="Account has been upgraded."
                        avatar={premiumStudent.avatarText}
                        name={premiumStudent.name}
                        premium
                    />
                )}
            </div>

            <div className="mx-auto mt-10 grid max-w-[900px] grid-cols-3 gap-5">
                {plans.map((plan) => {
                    const current = plan.id === "free";

                    return (
                        <PlanCard
                            key={plan.id}
                            title={plan.title}
                            price={plan.price}
                            period={plan.period}
                            desc={plan.desc}
                            button={plan.button}
                            popular={plan.popular}
                            gradient={plan.gradient}
                            current={current}
                            onClick={() => {
                                if (plan.id === "monthly" || plan.id === "yearly") {
                                    const student =
                                        freeStudent ?? students[0];
                                    if (student) {
                                        onStartPayment(student.id, plan.id);
                                    }
                                }
                            }}
                        />
                    );
                })}
            </div>
        </section>
    );
}

/* =========================
   PAYMENT PAGE
========================= */

function PaymentPage({
    selectedStudent,
    selectedPlan,
    selectedPlanId,
    onConfirmPayment,
    onBack,
}: {
    selectedStudent: ParentStudent;
    selectedPlan?: Plan;
    selectedPlanId: Exclude<PlanId, "free">;
    onConfirmPayment: (payload: PaymentPayload) => Promise<void>;
    onBack: () => void;
}) {
    const [cardNumber, setCardNumber] = useState("1234 5678 0125 9856");
    const [expiryDate, setExpiryDate] = useState("12/28");
    const [cvv, setCvv] = useState("123");
    const [cardholderName, setCardholderName] = useState("NGUYEN VAN ABC");
    const [invoiceEmail, setInvoiceEmail] = useState("abc@gmail.com");

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const cycle = selectedPlanId === "yearly" ? "Yearly" : "Monthly";
    const packageName =
        selectedPlanId === "yearly"
            ? "Premium yearly"
            : "Premium monthly";

    const price = selectedPlan?.price ?? "149.000đ";

    async function handleSubmit() {
        setError("");
        setSubmitting(true);

        try {
            await onConfirmPayment({
                studentId: selectedStudent.id,
                planId: selectedPlanId,
                cardNumber,
                expiryDate,
                cvv,
                cardholderName,
                invoiceEmail,
            });
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Payment failed."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="mt-10 rounded-[28px] bg-gradient-to-b from-[#000843] to-[#0037B8] px-24 py-12 text-white">
            <div className="mb-8">
                <h2 className="text-[36px] font-extrabold text-[#FB50DA]">
                    PAY
                </h2>

                <p className="mt-2 text-[24px] text-[#FB50DA]">
                    Complete the payment to activate the Premium package for{" "}
                    {selectedStudent.name}.
                </p>
            </div>

            <div className="grid grid-cols-[1fr_430px] gap-16">
                <div>
                    <h3 className="mb-5 text-[26px] font-extrabold">
                        Payment Method
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                        <PaymentButton>VISA</PaymentButton>
                        <PaymentButton>PAYPAL</PaymentButton>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                        <PaymentTitleIcon />
                        <h3 className="text-[28px] font-extrabold">
                            Card Information
                        </h3>
                    </div>

                    <LabelInput
                        label="Card number"
                        placeholder="1234 5678 0125 9856"
                        value={cardNumber}
                        onChange={setCardNumber}
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <LabelInput
                            label="Expiration date"
                            placeholder="MM / YY"
                            value={expiryDate}
                            onChange={setExpiryDate}
                        />

                        <LabelInput
                            label="CVV"
                            placeholder="123"
                            value={cvv}
                            onChange={setCvv}
                        />
                    </div>

                    <LabelInput
                        label="Cardholder name"
                        placeholder="NGUYEN VAN ABC"
                        value={cardholderName}
                        onChange={setCardholderName}
                    />

                    <LabelInput
                        label="Email for receiving invoices"
                        placeholder="abc@gmail.com"
                        value={invoiceEmail}
                        onChange={setInvoiceEmail}
                    />

                    <p className="mt-4 text-[15px]">
                        *Payment information is encrypted and secure.
                    </p>
                </div>

                <div className="self-center rounded-[28px] bg-[#F6F8FF] p-10 text-[#061C5F]">
                    <h3 className="mb-6 text-[18px] font-extrabold">
                        Order Summary
                    </h3>

                    <SummaryRow label="Package" value={packageName} />
                    <SummaryRow label="Enable for" value={selectedStudent.name} />
                    <SummaryRow label="Cycle" value={cycle} />
                    <SummaryRow label="Package Price" value={price} />
                    <SummaryRow label="VAT" value="0đ" />
                    <SummaryRow label="TOTAL" value={price} bold />

                    {error && (
                        <p className="mt-5 rounded-xl bg-red-100 px-4 py-2 text-center text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmit}
                        className="
              mt-8
              h-[42px]
              w-full
              rounded-full
              bg-gradient-to-r
              from-[#FB50DA]
              to-[#A658FB]
              text-[16px]
              font-extrabold
              text-white
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
                    >
                        {submitting ? "PROCESSING..." : "PAYMENT CONFIRMATION"}
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="
              mt-3
              h-[42px]
              w-full
              rounded-full
              border
              border-[#0056FF]
              text-[16px]
              text-[#061C5F]
            "
                    >
                        Go back to choosing a package
                    </button>
                </div>
            </div>
        </section>
    );
}

/* =========================
   SUCCESS PAGE
========================= */

function PaymentSuccessPage({
    selectedStudent,
    selectedPlan,
    selectedPlanId,
    onBack,
}: {
    selectedStudent: ParentStudent;
    selectedPlan?: Plan;
    selectedPlanId: Exclude<PlanId, "free">;
    onBack: () => void;
}) {
    const planName =
        selectedPlanId === "yearly"
            ? "Premium Yearly"
            : "Premium Monthly";

    const price = selectedPlan?.price ?? "149.000đ";

    const cycle =
        selectedPlanId === "yearly"
            ? "year"
            : "month";

    return (
        <section className="mt-10 overflow-hidden rounded-[28px] bg-[#0037B8] px-10 py-20 text-white">
            <div className="mx-auto max-w-[880px] rounded-[28px] border border-white/25 bg-white/15 p-12 text-center shadow-xl">
                <div className="text-[76px] font-extrabold text-[#C2FE47]">
                    ✓
                </div>

                <h2 className="mt-4 text-[38px] font-extrabold text-[#FB50DA]">
                    PAYMENT SUCCESSFUL
                </h2>

                <p className="mt-7 text-[26px] font-semibold">
                    The{" "}
                    <span className="text-[#C2FE47]">{planName}</span>{" "}
                    plan has been activated for{" "}
                    <span className="text-[#C2FE47]">{selectedStudent.name}</span>.
                </p>

                <div className="mx-auto mt-9 max-w-[760px] rounded-[24px] bg-white px-10 py-8 text-black">
                    <h3 className="text-[26px] font-extrabold">
                        Order details
                    </h3>

                    <p className="mt-5 text-[16px]">
                        Plan: {planName} · {price}/{cycle}
                    </p>

                    <p className="mt-3 text-[16px]">
                        Activated for: {selectedStudent.name}
                    </p>

                    <p className="mt-3 text-[16px]">
                        Order Auto-renew: On
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onBack}
                    className="mt-8 text-[28px] font-extrabold text-white hover:underline"
                >
                    Back
                </button>
            </div>
        </section>
    );
}