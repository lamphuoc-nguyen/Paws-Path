import type { ReactNode } from "react";

/** Page title row: heading + optional subtitle on the left, actions on the right. */
export function PageHeader({
    title,
    subtitle,
    actions,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
            <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
                {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
    );
}

/** White rounded surface used for all content blocks. */
export function Card({
    children,
    className = "",
    as: Tag = "section",
}: {
    children: ReactNode;
    className?: string;
    as?: "section" | "div" | "article";
}) {
    return (
        <Tag className={`rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
            {children}
        </Tag>
    );
}

/** Compact metric tile. */
export function StatCard({
    label,
    value,
    icon,
    tone = "brand",
}: {
    label: string;
    value: ReactNode;
    icon?: ReactNode;
    tone?: "brand" | "lime" | "pink" | "sky";
}) {
    const tones = {
        brand: "bg-brand/10 text-brand",
        lime: "bg-accent/40 text-ink",
        pink: "bg-accent-pink/15 text-[#B0149A]",
        sky: "bg-brand-400/15 text-brand-600",
    } as const;
    return (
        <div className="flex items-center gap-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
            {icon && (
                <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl [&>svg]:h-6 [&>svg]:w-6 ${tones[tone]}`}
                >
                    {icon}
                </div>
            )}
            <div className="min-w-0">
                <p className="text-sm font-medium text-muted">{label}</p>
                <p className="truncate font-display text-2xl font-extrabold text-ink">{value}</p>
            </div>
        </div>
    );
}
