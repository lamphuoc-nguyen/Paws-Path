import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";

const VARIANTS: Record<Variant, string> = {
    primary: "bg-brand text-white hover:bg-brand-600 focus-visible:ring-brand/40",
    secondary: "border border-slate-200 bg-white text-ink hover:bg-slate-50 focus-visible:ring-brand/30",
    ghost: "text-brand hover:bg-brand/10 focus-visible:ring-brand/30",
    danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400/50",
    accent: "bg-accent text-ink hover:brightness-95 focus-visible:ring-ink/30",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    loading?: boolean;
};

export default function Button({
    variant = "primary",
    loading = false,
    disabled,
    className = "",
    children,
    type = "button",
    ...rest
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
            {...rest}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
}
