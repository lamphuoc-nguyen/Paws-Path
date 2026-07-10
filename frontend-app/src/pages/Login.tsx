import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Logo from "../assets/LOGO.svg";
import AuthLayout from "../layouts/AuthLayout";

import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../mocks/mockUsers";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const user = await login({
        email,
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

          {/* EMAIL */}
          <div className="mt-[clamp(18px,3vh,32px)]">
            <label className="mb-2 block text-[clamp(18px,2.6vh,24px)] font-normal">
              Email
            </label>

            <input
              type="email"
              placeholder="parent@pawpaths.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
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

          {/* FORGOT + MOCK */}
          <div className="mt-[clamp(14px,2vh,22px)] flex items-start justify-between gap-6">
            <button
              type="button"
              className="text-left text-[clamp(16px,2.3vh,20px)] font-semibold hover:underline"
            >
              Forgot password?
            </button>

            <div className="text-right text-[clamp(10px,1.55vh,13px)] leading-5 text-white/80">
              <p>
                Parent: <b>parent@pawpaths.com</b>
              </p>
              <p>
                School: <b>school@pawpaths.com</b>
              </p>
              <p>
                Teacher: <b>teacher@pawpaths.com</b>
              </p>
              <p>
                Pass: <b>123456</b>
              </p>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-[16px] bg-red-500/20 px-5 py-2 text-center text-[16px] font-semibold text-red-100">
              {error}
            </p>
          )}

          {error && (
            <p className="mt-6 rounded-[16px] bg-red-500/20 px-5 py-3 text-center text-[18px] font-semibold text-red-100">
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