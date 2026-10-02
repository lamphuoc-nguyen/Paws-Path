import { useId } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const CONTROL =
    "w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 transition focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

type Common = { label: string; hint?: string; error?: string; className?: string };

type InputProps = Common & { as?: "input" } & InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = Common & { as: "textarea" } & TextareaHTMLAttributes<HTMLTextAreaElement>;
type SelectProps = Common & { as: "select" } & SelectHTMLAttributes<HTMLSelectElement>;

/** Label + control + hint/error, wired with htmlFor / aria-describedby / aria-invalid. */
export default function Field(props: InputProps | TextareaProps | SelectProps) {
    const { label, hint, error, className = "", as = "input", ...rest } = props;
    const id = useId();
    const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
    const shared = {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        className: `${CONTROL} ${error ? "border-red-400" : "border-slate-200"}`,
    };
    const required = (rest as { required?: boolean }).required;

    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
                {label}
                {required ? (
                    <span aria-hidden="true" className="text-red-500">
                        {" *"}
                    </span>
                ) : null}
            </label>
            {as === "textarea" ? (
                <textarea rows={4} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...shared} />
            ) : as === "select" ? (
                <select {...(rest as SelectHTMLAttributes<HTMLSelectElement>)} {...shared} />
            ) : (
                <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} {...shared} />
            )}
            {error ? (
                <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}
