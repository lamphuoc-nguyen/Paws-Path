import { useState } from "react";

export type FieldErrors = Record<string, string | undefined>;

/**
 * Validate-on-blur helper: errors are always computed by the caller, but only
 * shown for fields the user has left (or for every field after a submit attempt).
 */
export function useTouchedErrors(errors: FieldErrors) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);

  return {
    /** Error to display for a field, or undefined. */
    show: (name: string) => (touched[name] || attempted ? errors[name] : undefined),
    /** onBlur handler factory. */
    blur: (name: string) => () => setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true })),
    /** Call on submit; returns the first invalid field name, if any. */
    attempt: () => {
      setAttempted(true);
      return Object.keys(errors).find((name) => errors[name]);
    },
  };
}
