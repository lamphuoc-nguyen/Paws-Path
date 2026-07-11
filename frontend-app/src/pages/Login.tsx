import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Logo from "../assets/LOGO.svg";
import AuthLayout from "../layouts/AuthLayout";

import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../constants/routes";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const user = await login({
        identifier,
        password,
      });

      navigate(roleRedirectMap[user.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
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
      <main className="relative z-10 flex h-[calc(100dvh-111px)] items-center justify-center px-6">
        <form
          onSubmit={handleLogin}
          className="
            w-full
            max-w-[760px]
            rounded-[36px]
            border
            border-white/15
            bg-white/10
            px-[clamp(28px,4vw,56px)]
            py-[clamp(22px,3vh,38px)]
            shadow-[0_25px_80px_rgba(0,0,0,0.22)]
            backdrop-blur-xl
          "
        >
          {/* TITLE INSIDE CARD */}
          <div className="flex flex-col items-center text-center">
            <img
              src={Logo}
              alt="Paw & Paths"
              className="h-[clamp(36px,5vh,48px)] object-contain"
            />

            <h1 className="mt-2 text-[clamp(28px,4vh,36px)] font-extrabold leading-none">
              Log in
            </h1>

            <p className="mt-4 text-[clamp(16px,2.4vh,24px)] font-normal leading-tight">
              Enter your account information to continue your learning journey.
            </p>
          </div>

          {/* IDENTIFIER */}
          <div className="mt-[clamp(18px,3vh,32px)]">
            <label className="mb-2 block text-[clamp(18px,2.6vh,24px)] font-normal">
              Email or Username
            </label>

            <input
              type="text"
              placeholder="parent@pawpaths.com or student.0001"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              className="
                h-[clamp(62px,9vh,90px)]
                w-full
                rounded-[20px]
                border
                border-white/10
                bg-[rgba(217,217,217,0.20)]
                px-[clamp(28px,5vw,55px)]
                text-[clamp(18px,2.7vh,24px)]
                text-white
                outline-none
                placeholder:text-[#A6A6A6]
                transition
                focus:border-white/35
                focus:bg-[rgba(217,217,217,0.24)]
              "
            />
          </div>

          {/* PASSWORD */}
          <div className="mt-[clamp(16px,2.4vh,24px)]">
            <label className="mb-2 block text-[clamp(18px,2.6vh,24px)] font-normal">
              Password
            </label>

            <input
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="
                h-[clamp(62px,9vh,90px)]
                w-full
                rounded-[20px]
                border
                border-white/10
                bg-[rgba(217,217,217,0.20)]
                px-[clamp(28px,5vw,55px)]
                text-[clamp(18px,2.7vh,24px)]
                text-white
                outline-none
                placeholder:text-[#A6A6A6]
                transition
                focus:border-white/35
                focus:bg-[rgba(217,217,217,0.24)]
              "
            />
          </div>

          {/* FORGOT PASSWORD */}
          <div className="mt-[clamp(14px,2vh,22px)]">
            <button
              type="button"
              className="text-left text-[clamp(16px,2.3vh,20px)] font-semibold hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-[16px] bg-red-500/20 px-5 py-3 text-center text-[16px] font-semibold text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="
              mt-[clamp(16px,2.5vh,26px)]
              h-[clamp(62px,9vh,90px)]
              w-full
              rounded-[100px]
              bg-[rgba(217,217,217,0.20)]
              text-[clamp(26px,4vh,36px)]
              font-extrabold
              text-white
              transition
              hover:bg-[rgba(217,217,217,0.28)]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {submitting ? "Logging in..." : "Log in"}
          </button>

          <p className="mt-[clamp(12px,2vh,20px)] text-center text-[clamp(16px,2.4vh,22px)] font-normal">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold hover:underline"
            >
              Sign up
            </Link>
          </p>
        </form>
      </main>
    </AuthLayout>
  );
}