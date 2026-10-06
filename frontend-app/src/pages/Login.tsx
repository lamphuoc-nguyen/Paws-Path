import type { FormEvent } from "react";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import AuthLayout from "../layouts/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { AuthHeading, AuthSubmit, FormAlert } from "../components/auth/AuthParts";

import { useAuth } from "../context/AuthContext";
import { getPostLoginTarget } from "../utils/postLoginRedirect";

export default function Login() {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const { login, user } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;

  // Already signed in (or just logged in): go back to where the user came from
  // when their role may open it, otherwise to their own dashboard.
  if (user) {
    return <Navigate to={getPostLoginTarget(user.role, from)} replace />;
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!identifier.trim() || !password) {
      setError(t("login.missing"));
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      // The <Navigate> above runs once the auth context holds the user.
      await login({
        identifier,
        password,
      });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t("login.failed"));
      setSubmitting(false);
    }
  }

  const pill = "rounded-full bg-white/10 px-3 py-1 text-[13px] font-bold";

  return (
    <AuthLayout
      sideTitle={t("side.login.title")}
      sideText={t("side.login.text")}
      sideExtra={
        <ul className="flex flex-wrap gap-2">
          <li className={pill}>{t("side.login.students")}</li>
          <li className={pill}>{t("side.login.parents")}</li>
          <li className={pill}>{t("side.login.schools")}</li>
        </ul>
      }
      back={{ to: "/", label: t("layout.home") }}
    >
      <form
        onSubmit={handleLogin}
        noValidate
        aria-labelledby="login-title"
        className="flex w-full max-w-[440px] flex-col gap-4"
      >
        <AuthHeading id="login-title" title={t("login.title")} subtitle={t("login.subtitle")} />

        {error && <FormAlert id="login-error">{error}</FormAlert>}

        <AuthInput
          label={t("login.identifierLabel")}
          name="identifier"
          type="text"
          placeholder={t("login.identifierPlaceholder")}
          hint={t("login.studentHint")}
          value={identifier}
          onChange={setIdentifier}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          invalid={Boolean(error)}
          aria-describedby={error ? "login-error" : undefined}
        />

        <AuthInput
          label={t("login.passwordLabel")}
          name="password"
          type="password"
          placeholder={t("login.passwordPlaceholder")}
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          required
          invalid={Boolean(error)}
          aria-describedby={error ? "login-error" : undefined}
        />

        {/* "Forgot password?" is intentionally not rendered: there is no backend endpoint yet. */}

        <AuthSubmit disabled={submitting} aria-busy={submitting || undefined} className="mt-1">
          {submitting ? t("login.submitting") : t("login.submit")}
        </AuthSubmit>

        <p className="text-center text-base text-[#4A5172]">
          {t("login.noAccount")}{" "}
          <Link
            to="/register"
            className="inline-block py-2.5 font-extrabold text-brand-600 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            {t("login.signUp")}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
