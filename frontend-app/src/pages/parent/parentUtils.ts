/** Extract a numeric amount from strings such as "149.000 đ" or "Free". */
export function parsePrice(raw: string | undefined): number {
    const digits = (raw ?? "").replace(/\D/g, "");
    return digits ? Number(digits) : 0;
}

export function formatMoney(amount: number, lang: string): string {
    return new Intl.NumberFormat(lang, {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(amount);
}

/** Returns a localized date, or null when the value is not a real date (e.g. "N/A"). */
export function formatDate(raw: string | undefined, lang: string): string | null {
    if (!raw) return null;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(date);
}
