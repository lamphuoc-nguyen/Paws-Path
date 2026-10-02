import type { ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card } from "../../../components/ui/PageHeader";

/* ---------- Metric card ---------- */

export function MetricCard({
    title,
    value,
    note,
    progress,
}: {
    title: string;
    value: string;
    note?: string;
    /** 0-100: renders a progress bar */
    progress?: number;
}) {
    return (
        <Card as="div" className="flex flex-col justify-between gap-4">
            <div>
                <h3 className="text-sm font-bold text-muted">{title}</h3>
                <p className="mt-2 text-4xl font-extrabold leading-none text-ink">{value}</p>
            </div>
            {typeof progress === "number" && (
                <div
                    role="progressbar"
                    aria-label={title}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                >
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-brand to-brand-400"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}
            {note && <p className="text-sm text-muted">{note}</p>}
        </Card>
    );
}

/* ---------- Status pill ---------- */

const STATUS: Record<string, { key: string; tone: string }> = {
    Active: { key: "active", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
    "Not Activated": { key: "notActivated", tone: "bg-amber-50 text-amber-900 ring-amber-200" },
    Pending: { key: "pending", tone: "bg-amber-50 text-amber-900 ring-amber-200" },
    Inactive: { key: "inactive", tone: "bg-slate-100 text-slate-700 ring-slate-300" },
};

export function StatusPill({ status }: { status: string }) {
    const { t } = useTranslation("school");
    const known = STATUS[status];
    return (
        <span
            className={`inline-flex min-h-[28px] items-center rounded-full px-3 py-0.5 text-sm font-semibold ring-1 ring-inset ${
                known?.tone ?? "bg-slate-100 text-slate-700 ring-slate-300"
            }`}
        >
            {known ? t(`status.${known.key}`) : status}
        </span>
    );
}

/* ---------- Responsive data table (table >= md, stacked cards below) ---------- */

export type Column<T> = {
    key: string;
    header: string;
    cell: (row: T) => ReactNode;
    /** Action column: header is screen-reader only and the cell is not labelled on small screens. */
    action?: boolean;
};

export function DataTable<T>({
    caption,
    columns,
    rows,
    getKey,
}: {
    caption: string;
    columns: Column<T>[];
    rows: T[];
    getKey: (row: T) => string;
}) {
    const [first, ...rest] = columns;
    return (
        <>
            <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[560px] text-left text-base">
                    <caption className="sr-only">{caption}</caption>
                    <thead>
                        <tr className="border-b border-slate-200 text-sm font-bold text-muted">
                            {columns.map((col) => (
                                <th key={col.key} scope="col" className="px-3 py-3 font-bold">
                                    {col.action ? <span className="sr-only">{col.header}</span> : col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rows.map((row) => (
                            <tr key={getKey(row)}>
                                {columns.map((col) => (
                                    <td key={col.key} className="px-3 py-3 align-middle">
                                        {col.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ul className="space-y-3 md:hidden" aria-label={caption}>
                {rows.map((row) => (
                    <li key={getKey(row)} className="rounded-2xl border border-slate-200 bg-surface/60 p-4">
                        <div className="font-bold text-ink">{first.cell(row)}</div>
                        <dl className="mt-3 space-y-2 text-sm">
                            {rest
                                .filter((col) => !col.action)
                                .map((col) => (
                                    <div key={col.key} className="flex items-center justify-between gap-4">
                                        <dt className="shrink-0 font-semibold text-muted">{col.header}</dt>
                                        <dd className="min-w-0 break-words text-right text-ink">{col.cell(row)}</dd>
                                    </div>
                                ))}
                        </dl>
                        {rest.some((col) => col.action) && (
                            <div className="mt-3 flex flex-wrap justify-end gap-2">
                                {rest
                                    .filter((col) => col.action)
                                    .map((col) => (
                                        <div key={col.key}>{col.cell(row)}</div>
                                    ))}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}

/* ---------- Switch ---------- */

export function SwitchControl({
    checked,
    onChange,
    labelledBy,
    disabled,
}: {
    checked: boolean;
    onChange: () => void;
    labelledBy: string;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-labelledby={labelledBy}
            disabled={disabled}
            onClick={onChange}
            className="flex h-11 w-16 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
            <span
                aria-hidden="true"
                className={`relative h-7 w-14 rounded-full transition ${checked ? "bg-brand" : "bg-slate-500"}`}
            >
                <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        checked ? "left-8" : "left-1"
                    }`}
                />
            </span>
        </button>
    );
}

/* ---------- Key/value rows ---------- */

export function InfoRow({
    label,
    value,
    copyValue,
    onCopy,
    copied,
}: {
    label: string;
    value: ReactNode;
    copyValue?: string;
    onCopy?: (value: string) => void;
    copied?: boolean;
}) {
    const { t } = useTranslation("school");
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-slate-100 py-2 last:border-b-0">
            <dt className="text-sm font-semibold text-muted">{label}</dt>
            <dd className="flex items-center gap-2 text-right font-bold text-ink">
                <span className="break-words">{value}</span>
                {copyValue && onCopy && (
                    <button
                        type="button"
                        onClick={() => onCopy(copyValue)}
                        aria-label={t("payment.copyLabel", { label })}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-brand transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                        {copied ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                    </button>
                )}
            </dd>
        </div>
    );
}

/* ---------- Decorative QR placeholder ---------- */

export function QrPlaceholder() {
    return (
        <div aria-hidden="true" className="grid h-8 w-8 grid-cols-3 gap-0.5">
            {Array.from({ length: 9 }).map((_, index) => (
                <div key={index} className={index % 2 === 0 ? "bg-ink" : "bg-slate-200"} />
            ))}
        </div>
    );
}
