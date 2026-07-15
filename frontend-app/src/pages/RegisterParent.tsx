import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";
import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../constants/routes";

type RegisterInputProps = {
  label: string;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (val: string) => void;
};

function RegisterInput({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
}: RegisterInputProps) {
  return (
    <div className="w-full">
      <label className="mb-1 block text-[16px] font-medium text-white/90">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          h-[52px]
          w-full
          rounded-[12px]
          border
          border-white/10
          bg-[rgba(217,217,217,0.20)]
          px-[20px]
          text-[16px]
          font-normal
          text-white
          outline-none
          placeholder:text-[#A6A6A6]
          transition
          focus:border-white/35
          focus:bg-[rgba(217,217,217,0.24)]
        "
      />
    </div>
  );
}

export default function RegisterParent() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    setSubmitting(true);

    try {
      const user = await register({
        fullName,
        email,
        password,
        role: "PARENT",
        relationshipType: "PARENT",
      });
      navigate(roleRedirectMap[user.role] || "/dashboard/parent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]
        text-white
      "
    >
      {/* HEADER */}
      <header className="h-[111px] bg-[#000843]">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between">
          <Link to="/" className="flex items-center gap-4">
            <img
              src={Logo}
              alt="PAW&PATHS"
              className="h-[48px] object-contain"
            />
          </Link>

          <div className="flex items-center gap-6">
            <Link
              to="/login"
              className="
                text-[16px]
                font-medium
                text-[#C2FE47]
                transition
                hover:text-white
              "
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="
                text-[16px]
                font-medium
                text-white
                transition
                hover:text-[#C2FE47]
              "
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* ROCKET */}
      <img
        src={Rocket}
        alt="Rocket"
        className="
          pointer-events-none
          absolute
          right-[45px]
          top-[178px]
          hidden
          w-[345px]
          lg:block
        "
      />

      {/* MAIN CONTENT */}
      <main className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[64px] pb-16">
        {/* TITLE */}
        <section className="flex flex-col items-center text-center">
          <img
            src={Logo}
            alt="PAW&PATHS"
            className="h-[40px] object-contain"
          />

          <h1
            className="
              mt-2
              text-[28px]
              font-extrabold
              uppercase
              leading-[1.15]
              text-white
            "
          >
            Register a{" "}
            <span className="text-[#C2FE47]">
              Parent Account
            </span>
          </h1>

          <p
            className="
              mt-3
              text-[16px]
              font-normal
              text-white/80
            "
          >
            Track your child&apos;s learning progress all within a single platform.
          </p>
        </section>

        {/* FORM CARD */}
        <form
          onSubmit={handleRegister}
          className="
            mt-[32px]
            w-full
            max-w-[600px]
            rounded-[24px]
            border
            border-white/15
            bg-white/10
            px-[40px]
            py-[32px]
            shadow-[0_25px_80px_rgba(0,0,0,0.22)]
            backdrop-blur-xl
          "
        >
          <div className="flex flex-col gap-4">
            <RegisterInput
              label="Full name"
              placeholder="Nguyen Van A"
              value={fullName}
              onChange={setFullName}
            />

            <RegisterInput
              label="Email"
              placeholder="ngvanA@paw&paths.com"
              type="email"
              value={email}
              onChange={setEmail}
            />

            <RegisterInput
              label="Phone number"
              placeholder="0123 456 789"
              type="tel"
              value={phone}
              onChange={setPhone}
            />

            <RegisterInput
              label="Password"
              placeholder="••••••"
              type="password"
              value={password}
              onChange={setPassword}
            />

            <RegisterInput
              label="Confirm password"
              placeholder="••••••"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
          </div>

          {error && (
            <p className="mt-4 rounded-[12px] bg-red-500/20 px-4 py-2 text-center text-[14px] font-semibold text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="
              mt-8
              h-[56px]
              w-full
              rounded-[100px]
              bg-[rgba(217,217,217,0.20)]
              text-[20px]
              font-extrabold
              text-white
              transition
              hover:bg-[rgba(217,217,217,0.28)]
              active:scale-[0.99]
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            {submitting ? "Creating..." : "Create account"}
          </button>

          <p className="mt-6 text-center text-[16px] font-normal text-white">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold hover:underline"
            >
              Log in
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}