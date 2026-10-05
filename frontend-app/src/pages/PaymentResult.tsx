import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/apiClient";

type PaymentResultData = {
    txnRef: string;
    status: "PENDING" | "SUCCESS" | "FAILED";
    ownerType: "USER" | "SCHOOL";
    planCode: string;
    amount: number;
};

type State =
    | { kind: "loading" }
    | { kind: "done"; result: PaymentResultData }
    | { kind: "error" };

/**
 * VNPay sends the browser here (vnp_ReturnUrl) with the signed result in the query string.
 * The backend verifies the signature and applies the result; this page only shows it.
 */
export default function PaymentResult() {
    const { t, i18n } = useTranslation("payment");
    const { user } = useAuth();
    const navigate = useNavigate();
    const headingRef = useRef<HTMLHeadingElement>(null);
    // Without VNPay's query there is nothing to verify
    const [state, setState] = useState<State>(() =>
        window.location.search.includes("vnp_TxnRef") ? { kind: "loading" } : { kind: "error" }
    );

    useEffect(() => {
        const query = window.location.search;
        if (!query.includes("vnp_TxnRef")) return;
        let cancelled = false;
        apiClient
            .get(`/payments/vnpay/return${query}`)
            .then((response) => {
                if (!cancelled) setState({ kind: "done", result: response.data.data as PaymentResultData });
            })
            .catch(() => {
                if (!cancelled) setState({ kind: "error" });
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (state.kind !== "loading") headingRef.current?.focus();
    }, [state.kind]);

    const school = state.kind === "done" && state.result.ownerType === "SCHOOL";
    const backPath = !user ? "/login" : school || user.role === "SCHOOL" ? "/school" : "/parent";
    const success = state.kind === "done" && state.result.status === "SUCCESS";

    return (
        <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
            <section className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
                {state.kind === "loading" ? (
                    <div role="status" className="flex flex-col items-center gap-4 text-ink">
                        <Loader2 className="h-12 w-12 animate-spin text-brand" aria-hidden="true" />
                        <p className="text-lg font-bold">{t("checking")}</p>
                    </div>
                ) : (
                    <>
                        {success ? (
                            <CheckCircle2 className="mx-auto h-16 w-16 text-brand" aria-hidden="true" />
                        ) : (
                            <XCircle className="mx-auto h-16 w-16 text-red-600" aria-hidden="true" />
                        )}
                        <h1
                            ref={headingRef}
                            tabIndex={-1}
                            className="mt-4 text-2xl font-extrabold text-ink outline-none sm:text-3xl"
                        >
                            {state.kind === "error" ? t("errorTitle") : success ? t("successTitle") : t("failedTitle")}
                        </h1>
                        <p className="mt-3 text-base text-muted">
                            {state.kind === "error"
                                ? t("errorMessage")
                                : success
                                    ? t(school ? "successMessageSchool" : "successMessage")
                                    : t("failedMessage")}
                        </p>
                        {state.kind === "done" && (
                            <dl className="mt-6 space-y-2 rounded-2xl bg-surface p-5 text-left text-sm text-ink">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted">{t("plan")}</dt>
                                    <dd className="font-semibold">{t(`plans.${state.result.planCode}`, { defaultValue: state.result.planCode })}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted">{t("amount")}</dt>
                                    <dd className="font-semibold">
                                        {new Intl.NumberFormat(i18n.language, { style: "currency", currency: "VND" }).format(state.result.amount)}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted">{t("orderId")}</dt>
                                    <dd className="break-all font-mono text-xs">{state.result.txnRef}</dd>
                                </div>
                            </dl>
                        )}
                        <Button className="mt-6" onClick={() => navigate(backPath, { replace: true })}>
                            {user ? t("back") : t("login")}
                        </Button>
                    </>
                )}
            </section>
        </main>
    );
}
