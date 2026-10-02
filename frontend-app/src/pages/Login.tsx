import type { FormEvent } from "react";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Logo from "../assets/LOGO.svg";
import AuthLayout from "../layouts/AuthLayout";
import AuthInput from "../components/auth/AuthInput";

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

  return (
    <AuthLayout
      authRight="signup"
      active="signup"
      showRocket
      showFooter={false}
    >
      <main
        id="main-content"
        className="relative z-10 flex h-[calc(100dvh-111px)] items-center justify-center overflow-y-auto px-4 py-6"
      >
        <form
          onSubmit={handleLogin}
          noValidate
          aria-labelledby="login-title"
          className="
            w-full
            max-w-[440px]
            rounded-[28px]
            border
            border-white/15
            bg-white/10
            px-6
            py-7
            sm:px-9
            sm:py-8
            shadow-[0_25px_80px_rgba(0,0,0,0.22)]
            backdrop-blur-xl
          "
        >
          {/* TITLE INSIDE CARD */}
          <div className="flex flex-col items-center text-center">
            <img
              src={Logo}
              alt=""
              aria-hidden="true"
              className="h-9 object-contain"
            />

            <h1 id="login-title" className="mt-2 text-[28px] font-extrabold leading-none">
              {t("login.title")}
            </h1>

            <p className="mt-3 text-[15px] font-normal leading-snug text-white/85">
              {t("login.subtitle")}
            </p>
          </div>

          {/* IDENTIFIER */}
          <div className="mt-7">
            <AuthInput
              size="compact"
              label={t("login.identifierLabel")}
              name="identifier"
              type="text"
              placeholder={t("login.identifierPlaceholder")}
              value={identifier}
              onChange={setIdentifier}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>

          {/* PASSWORD */}
          <div className="mt-4">
            <AuthInput
              size="compact"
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
          </div>

          {/* "Forgot password?" is intentionally not rendered: there is no backend endpoint yet. */}

          {error && (
            <p
              id="login-error"
              role="alert"
              className="mt-4 rounded-[12px] bg-red-500/20 px-4 py-2.5 text-center text-[14px] font-semibold text-red-100"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting || undefined}
            className="
              mt-5
              h-12
              w-full
              rounded-[100px]
              bg-[rgba(217,217,217,0.20)]
              text-[18px]
              font-extrabold
              text-white
              transition
              hover:bg-[rgba(217,217,217,0.28)]
              focus-visible:outline
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#C2FE47]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {submitting ? t("login.submitting") : t("login.submit")}
          </button>

          <p className="mt-5 text-center text-[14px] font-normal">
            {t("login.noAccount")}{" "}
            <Link
              to="/register"
              className="inline-block py-2 font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C2FE47]"
            >
              {t("login.signUp")}
            </Link>
          </p>
        </form>
      </main>
    </AuthLayout>
  );
}
