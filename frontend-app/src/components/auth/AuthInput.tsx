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
  /** Helper line under the field (hidden while an error shows). */
  hint?: string;
  size?: Size;
};

const SIZES: Record<Size, string> = {
  compact: "h-12 text-[16px]",
  regular: "h-[50px] text-[16px]",
};

/**
 * Shared input for the auth pages (white field on the light form side): label wired with
 * htmlFor/id, aria-invalid / aria-describedby, inline error or hint, and a show/hide toggle
 * for password fields.
 */
export default function AuthInput({
  label,
  value,
  onChange,
  error,
  invalid,
  hint,
  size = "regular",
  type = "text",
  required,
  className = "",
  ...rest
}: AuthInputProps) {
  const { t } = useTranslation("auth");
  const id = useId();
  const errorId = `${id}-err`;
  const hintId = `${id}-hint`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const hasError = Boolean(error) || Boolean(invalid);
  const showHint = Boolean(hint) && !error;
  const describedBy =
    [error ? errorId : undefined, showHint ? hintId : undefined, rest["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={`flex w-full min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[15px] font-extrabold text-ink">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-brand-600">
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
          className={`${SIZES[size]} w-full min-w-0 rounded-[14px] border-2 bg-white px-4 font-semibold text-ink outline-none transition placeholder:font-medium placeholder:text-[#6B7194] focus:border-brand-600 focus:ring-4 focus:ring-brand-600/20 ${
            hasError ? "border-[#D64545]" : "border-[#CDD3EC]"
          } ${isPassword ? "pr-12" : ""}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-pressed={revealed}
            aria-label={revealed ? t("password.hide") : t("password.show")}
            className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[10px] text-[#4A5172] transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/50"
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
        <p id={errorId} role="alert" className="text-[14px] font-bold leading-snug text-[#B42323]">
          {error}
        </p>
      )}
      {showHint && (
        <p id={hintId} className="text-[14px] leading-snug text-[#4A5172]">
          {hint}
        </p>
      )}
    </div>
  );
}
