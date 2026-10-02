import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";

type Size = "compact" | "regular";

type AuthInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Inline validation message (shown under the field). */
  error?: string;
  /** Mark invalid without an inline message (e.g. a form-level error). */
  invalid?: boolean;
  size?: Size;
};

const SIZES: Record<Size, { label: string; input: string }> = {
  compact: {
    label: "mb-1.5 block text-[14px] font-medium",
    input: "h-12 rounded-[14px] px-4 text-[15px]",
  },
  regular: {
    label: "mb-1 block text-[16px] font-medium text-white/90",
    input: "h-[52px] rounded-[12px] px-[20px] text-[16px]",
  },
};

/**
 * Shared glass-style input for the auth pages: label wired with htmlFor/id,
 * aria-invalid / aria-describedby, inline error and optional show/hide toggle
 * for password fields.
 */
export default function AuthInput({
  label,
  value,
  onChange,
  error,
  invalid,
  size = "regular",
  type = "text",
  required,
  className = "",
  ...rest
}: AuthInputProps) {
  const { t } = useTranslation("auth");
  const id = useId();
  const errorId = `${id}-err`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const s = SIZES[size];
  const hasError = Boolean(error) || Boolean(invalid);
  const describedBy =
    [error ? errorId : undefined, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`w-full ${className}`}>
      <label htmlFor={id} className={s.label}>
        {label}
        {required ? (
          <span aria-hidden="true" className="text-[#C2FE47]">
            {" *"}
          </span>
        ) : null}
      </label>

      <div className="relative">
        <input
          {...rest}
          id={id}
          type={isPassword && revealed ? "text" : type}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedBy}
          className={`${s.input} w-full border bg-[rgba(217,217,217,0.20)] text-white outline-none transition placeholder:text-[#A6A6A6] focus:border-white/35 focus:bg-[rgba(217,217,217,0.24)] focus-visible:ring-2 focus-visible:ring-[#C2FE47]/70 ${
            hasError ? "border-red-300" : "border-white/10"
          } ${isPassword ? "pr-12" : ""}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-pressed={revealed}
            aria-label={revealed ? t("password.hide") : t("password.show")}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white/85 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2FE47]/70"
          >
            {revealed ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[14px] font-semibold text-red-100"
        >
          {error}
        </p>
      )}
    </div>
  );
}
