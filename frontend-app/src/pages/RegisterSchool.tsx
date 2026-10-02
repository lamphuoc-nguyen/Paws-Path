import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";
import SiteHeader from "../components/layout/SiteHeader";
import AuthInput from "../components/auth/AuthInput";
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
      setError(t("form.fixErrors"));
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
    <div className="relative min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#C2FE47] focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
      >
        {t("skip", { ns: "landing" })}
      </a>

      <SiteHeader variant="auth" authRight="both" />

      {/* ROCKET (decorative) */}
      <img
        src={Rocket}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-[45px] top-[170px] hidden w-[345px] opacity-80 lg:block"
      />

      <main
        id="main-content"
        className="relative z-10 mx-auto flex max-w-[920px] flex-col items-center px-4 pb-[80px] pt-10 sm:px-6 md:pt-[64px]"
      >
        {/* TITLE */}
        <section className="flex flex-col items-center text-center">
          <img src={Logo} alt="" aria-hidden="true" className="h-[40px] object-contain" />

          <h1 className="mt-2 text-[24px] font-extrabold uppercase leading-[1.15] text-white sm:text-[28px]">
            {t("school.titlePrefix")}{" "}
            <span className="text-[#FB50DA]">{t("school.titleAccent")}</span>
          </h1>

          <p className="mt-3 text-center text-[16px] font-normal text-white/90">
            {t("school.subtitle")}
          </p>
        </section>

        {/* FORM CARD */}
        <form
          onSubmit={handleRegister}
          noValidate
          className="mt-8 w-full max-w-[600px] rounded-[24px] border border-white/15 bg-white/10 px-5 py-7 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:px-[40px] sm:py-[32px]"
        >
          <div className="flex flex-col gap-4">
            <AuthInput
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

            <AuthInput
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

            <AuthInput
              label={t("fields.address")}
              name="address"
              autoComplete="street-address"
              placeholder={t("placeholders.address")}
              value={address}
              onChange={setAddress}
            />

            <AuthInput
              label={t("fields.contactPerson")}
              name="contactPerson"
              autoComplete="name"
              placeholder={t("placeholders.contactPerson")}
              value={contactPerson}
              onChange={setContactPerson}
            />

            <AuthInput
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

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-[12px] bg-red-500/20 px-4 py-2 text-center text-[14px] font-semibold text-red-100"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting || undefined}
            className="mt-8 h-[56px] w-full rounded-[100px] bg-[rgba(217,217,217,0.20)] text-[20px] font-extrabold text-white transition hover:bg-[rgba(217,217,217,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? t("form.creating") : t("form.create")}
          </button>

          <p className="mt-6 text-center text-[16px] font-normal text-white">
            {t("form.haveAccount")}{" "}
            <Link
              to="/login"
              className="inline-block py-2 font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C2FE47]"
            >
              {t("form.logIn")}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
