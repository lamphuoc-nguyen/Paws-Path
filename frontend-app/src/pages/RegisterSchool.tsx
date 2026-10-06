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

export default function RegisterSchool() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { register, user: currentUser } = useAuth();

  const [schoolName, setSchoolName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    schoolName: schoolName.trim() ? undefined : t("form.required"),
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
        // Backend currently generates school name from fullName: "School of " + fullName
        // So we send contactPerson as fullName for now
        fullName: contactPerson || schoolName || "School Admin",
        email,
        password,
        role: "SCHOOL_ADMIN",
      });
      navigate(roleRedirectMap[user.role]);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t("form.registerFailed"));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      sideTitle={t("side.school.title")}
      sideText={t("side.school.text")}
      back={{ to: "/register", label: t("layout.changeRole") }}
      topRight={<HaveAccount />}
    >
      {/* Seven fields in four rows so the page fits one window (these pages never scroll). */}
      <form
        onSubmit={handleRegister}
        noValidate
        aria-labelledby="school-title"
        className="flex w-full max-w-[560px] flex-col gap-3.5"
      >
        <AuthHeading
          id="school-title"
          step={t("form.step")}
          title={
            <>
              {t("school.titlePrefix")} <AuthAccent>{t("school.titleAccent")}</AuthAccent>
            </>
          }
        />

        {error && <FormAlert>{error}</FormAlert>}

        <div className="grid grid-cols-2 items-start gap-3.5">
          <AuthInput
            size="compact"
            label={t("fields.schoolName")}
            name="schoolName"
            autoComplete="organization"
            placeholder={t("placeholders.schoolName")}
            value={schoolName}
            onChange={setSchoolName}
            onBlur={field.blur("schoolName")}
            error={field.show("schoolName")}
            required
          />

          <AuthInput
            size="compact"
            label={t("fields.schoolEmail")}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={t("placeholders.schoolEmail")}
            value={email}
            onChange={setEmail}
            onBlur={field.blur("email")}
            error={field.show("email")}
            required
          />
        </div>

        <AuthInput
          size="compact"
          label={t("fields.address")}
          name="address"
          autoComplete="street-address"
          placeholder={t("placeholders.address")}
          value={address}
          onChange={setAddress}
        />

        <div className="grid grid-cols-2 items-start gap-3.5">
          <AuthInput
            size="compact"
            label={t("fields.contactPerson")}
            name="contactPerson"
            autoComplete="name"
            placeholder={t("placeholders.contactPerson")}
            value={contactPerson}
            onChange={setContactPerson}
          />

          <AuthInput
            size="compact"
            label={t("fields.phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("placeholders.phoneSchool")}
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
