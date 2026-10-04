import { Inbox, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import Button from "./Button";

export function LoadingState({ label, className = "" }: { label?: string; className?: string }) {
    const { t } = useTranslation();
    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex flex-col items-center justify-center gap-4 py-16 ${className}`}
        >
            <div
                className="h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand"
                aria-hidden="true"
            />
            <p className="text-sm font-medium text-muted">{label ?? t("loading")}</p>
        </div>
    );
}

/** Pulsing placeholder block for card/list skeletons. */
export function Skeleton({ className = "" }: { className?: string }) {
    return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
}

export function ErrorState({
    message,
    onRetry,
    className = "",
}: {
    message?: string;
    onRetry?: () => void;
    className?: string;
}) {
    const { t } = useTranslation();
    return (
        <div
            role="alert"
            className={`flex flex-col items-center gap-4 rounded-3xl border border-red-100 bg-red-50 px-6 py-12 text-center ${className}`}
        >
            <TriangleAlert className="h-10 w-10 text-red-500" aria-hidden="true" />
            <p className="max-w-md text-base font-semibold text-red-700">{message ?? t("errors.load")}</p>
            {onRetry && (
                <Button variant="secondary" onClick={onRetry}>
                    {t("retry")}
                </Button>
            )}
        </div>
    );
}

export function EmptyState({
    title,
    description,
    action,
    className = "",
}: {
    title?: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    const { t } = useTranslation();
    return (
        <div
            className={`flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center ${className}`}
        >
            <Inbox className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="text-base font-bold text-ink">{title ?? t("empty.title")}</p>
            <p className="max-w-md text-sm text-muted">{description ?? t("empty.description")}</p>
            {action}
        </div>
    );
}
