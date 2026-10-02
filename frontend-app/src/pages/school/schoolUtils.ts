import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/** Translated fallback plus the server's message (if any) as detail. */
export function apiErrorMessage(err: unknown, fallback: string): string {
    const detail = (err as { response?: { data?: { message?: unknown } } } | null)?.response?.data?.message;
    return typeof detail === "string" && detail.trim() ? `${fallback} (${detail.trim()})` : fallback;
}

/** "GRADE 6" -> 6 (null when there is no number). */
export function gradeNumber(grade: string): number | null {
    const match = grade.match(/\d+/);
    return match ? Number(match[0]) : null;
}

export function isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** Locale-aware number, percent, currency and date helpers bound to the active i18n language. */
export function useFormat() {
    const { i18n } = useTranslation();
    const lng = i18n.language;
    return useMemo(
        () => ({
            number: (n: number) => new Intl.NumberFormat(lng).format(n),
            percent: (n: number) =>
                new Intl.NumberFormat(lng, { style: "percent", maximumFractionDigits: 0 }).format(n / 100),
            signedPercent: (n: number) =>
                new Intl.NumberFormat(lng, {
                    style: "percent",
                    maximumFractionDigits: 0,
                    signDisplay: "always",
                }).format(n / 100),
            vnd: (n: number) =>
                new Intl.NumberFormat(lng, { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n),
            hours: (n: number) =>
                new Intl.NumberFormat(lng, { maximumFractionDigits: 1 }).format(n),
            /** Accepts dd/MM/yyyy or ISO strings; returns the raw value when unparseable. */
            date: (value: string) => {
                let date: Date | null = null;
                const dmy = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                if (dmy) date = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
                else if (!Number.isNaN(Date.parse(value))) date = new Date(value);
                return date
                    ? new Intl.DateTimeFormat(lng, { dateStyle: "long" }).format(date)
                    : value;
            },
        }),
        [lng]
    );
}
