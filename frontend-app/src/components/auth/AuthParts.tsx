import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Page title block on the auth pages: optional step label, title, optional subtitle. */
export function AuthHeading({
    id,
    step,
    title,
    subtitle,
}: {
    id?: string;
    step?: string;
    title: ReactNode;
    subtitle?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            {step && <p className="text-[13px] font-extrabold uppercase tracking-[1.2px] text-brand-600">{step}</p>}
            <h1 id={id} className="text-[32px] font-extrabold leading-[1.05] text-[#000843] sm:text-[40px]">
                {title}
            </h1>
            {subtitle && <p className="text-base leading-snug text-[#4A5172]">{subtitle}</p>}
        </div>
    );
}

/** Highlighted words inside an AuthHeading title. */
export function AuthAccent({ children }: { children: ReactNode }) {
    return <span className="rounded-lg bg-accent px-1.5 box-decoration-clone">{children}</span>;
}

/** Form-level error banner. */
export function FormAlert({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <p
            id={id}
            role="alert"
            className="flex items-center gap-2.5 rounded-[14px] border-2 border-[#F3B4B4] bg-[#FFF1F1] px-3.5 py-2.5 text-[15px] font-bold leading-snug text-[#8F1D1D]"
        >
            <AlertCircle className="h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            {children}
        </p>
    );
}

/** The chunky lime submit button (outlined, with a solid shadow like the game buttons). */
export function AuthSubmit({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            type="submit"
            {...rest}
            className={`h-[54px] w-full rounded-full border-[3px] border-[#000843] bg-accent font-display text-[21px] font-extrabold text-[#000843] shadow-[0_5px_0_#000843] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/40 enabled:active:translate-y-0.5 enabled:active:shadow-[0_3px_0_#000843] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        >
            {children}
        </button>
    );
}

/** "Have an account? Log in" for the sign-up top bar (the question hides on phones). */
export function HaveAccount() {
    const { t } = useTranslation("auth");
    return (
        <p className="text-[15px] text-[#4A5172]">
            <span className="hidden sm:inline">{t("form.haveAccount")} </span>
            <Link
                to="/login"
                className="inline-block py-2.5 font-extrabold text-brand-600 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
            >
                {t("form.logIn")}
            </Link>
        </p>
    );
}
