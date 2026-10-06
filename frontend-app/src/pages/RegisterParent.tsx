import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AuthLayout from "../layouts/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { AuthAccent, AuthHeading, AuthSubmit, FormAlert, HaveAccount } from "../components/auth/AuthParts";
import { useTouchedErrors } from "../components/auth/useTouchedErrors";
import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../constants/routes";
import { isValidEmail } from "../utils/validation";

export default function RegisterParent() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { register, user: currentUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    fullName: fullName.trim() ? undefined : t("form.required"),
    email: !email.trim()
      ? t("form.required")
      : isValidEmail(email)
        ? undefined
        : t("form.emailInvalid"),
    password: password ? undefined : t("form.required"),
    confirmPassword: !confirmPassword
      ? t("form.required")
      : confirmPassword !== password
        ? t("form.passwordMismatch")
        : undefined,
  };
  const field = useTouchedErrors(errors);

  if (currentUser) {
    return <Navigate to={roleRedirectMap[currentUser.role]} replace />;
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const firstInvalid = field.attempt();
    if (firstInvalid) {
      // Each field shows its own message and focus moves to the first one. A banner on top
      // would push the button off this no-scroll page, so it is kept for server errors only.
      setError("");
      (e.currentTarget.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const user = await register({
        fullName,
        email,
        password,
        role: "PARENT",
        relationshipType: "PARENT",
      });
      navigate(roleRedirectMap[user.role]);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t("form.registerFailed"));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      sideTitle={t("side.parent.title")}
      sideText={t("side.parent.text")}
      back={{ to: "/register", label: t("layout.changeRole") }}
      topRight={<HaveAccount />}
    >
      {/* Fields are paired into rows so the page fits one window (these pages never scroll). */}
      <form
        onSubmit={handleRegister}
        noValidate
        aria-labelledby="parent-title"
        className="flex w-full max-w-[540px] flex-col gap-3.5"
      >
        <AuthHeading
          id="parent-title"
          step={t("form.step")}
          title={
            <>
              {t("parent.titlePrefix")} <AuthAccent>{t("parent.titleAccent")}</AuthAccent>
            </>
          }
          subtitle={t("parent.subtitle")}
        />

        {error && <FormAlert>{error}</FormAlert>}

        <AuthInput
          size="compact"
          label={t("fields.fullName")}
          name="fullName"
          autoComplete="name"
          placeholder={t("placeholders.fullName")}
          value={fullName}
          onChange={setFullName}
          onBlur={field.blur("fullName")}
          error={field.show("fullName")}
          required
        />

        <div className="grid grid-cols-2 items-start gap-3.5">
          <AuthInput
            size="compact"
            label={t("fields.email")}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={t("placeholders.email")}
            value={email}
            onChange={setEmail}
            onBlur={field.blur("email")}
            error={field.show("email")}
            required
          />

          <AuthInput
            size="compact"
            label={t("fields.phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("placeholders.phoneParent")}
            value={phone}
            onChange={setPhone}
          />
        </div>

        <div className="grid grid-cols-2 items-start gap-3.5">
          <AuthInput
            size="compact"
            label={t("fields.password")}
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••"
            value={password}
            onChange={setPassword}
            onBlur={field.blur("password")}
            error={field.show("password")}
            required
          />

          <AuthInput
            size="compact"
            label={t("fields.confirmPassword")}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="••••••"
            value={confirmPassword}
            onChange={setConfirmPassword}
            onBlur={field.blur("confirmPassword")}
            error={field.show("confirmPassword")}
            required
          />
        </div>

        <AuthSubmit disabled={submitting} aria-busy={submitting || undefined} className="mt-1.5">
          {submitting ? t("form.creating") : t("form.create")}
        </AuthSubmit>
      </form>
    </AuthLayout>
  );
}
