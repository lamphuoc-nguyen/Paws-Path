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
    <AuthLayout authRight="signup" active="signup" showRocket>
      <main className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[62px] pb-[120px]">
        <img
          src={Logo}
          alt="Paw & Paths"
          className="h-[48px] object-contain"
        />

        <h1 className="mt-2 text-[36px] font-extrabold leading-none">
          Log in
        </h1>

        <p className="mt-8 text-center text-[24px] font-normal">
          Enter your account information to continue your learning journey.
        </p>

        <div className="mt-8 w-full rounded-[20px] border border-white/15 bg-white/10 px-6 py-4 text-[16px] text-white/90 backdrop-blur-md">
          <p className="font-semibold text-[#C2FE47]">Mock accounts:</p>

          <p className="mt-2">
            Parent: <b>parent@pawpaths.com</b> / <b>123456</b>
          </p>

          <p>
            School: <b>school@pawpaths.com</b> / <b>123456</b>
          </p>

          <p>
            Teacher: <b>teacher@pawpaths.com</b> / <b>123456</b>
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="mt-8 w-full rounded-[36px] border border-white/15 bg-white/10 px-[56px] py-[46px] shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl"
        >
          <div>
            <label className="mb-2 block text-[24px] font-normal">
              Email
            </label>

            <input
              type="email"
              placeholder="parent@pawpaths.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              className="h-[104px] w-full rounded-[20px] border border-white/10 bg-[rgba(217,217,217,0.20)] px-[65px] text-[24px] text-white outline-none placeholder:text-[#A6A6A6] transition focus:border-white/35 focus:bg-[rgba(217,217,217,0.24)]"
            />
          </div>

          <div className="mt-8">
            <label className="mb-2 block text-[24px] font-normal">
              Password
            </label>

            <input
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="h-[104px] w-full rounded-[20px] border border-white/10 bg-[rgba(217,217,217,0.20)] px-[65px] text-[24px] text-white outline-none placeholder:text-[#A6A6A6] transition focus:border-white/35 focus:bg-[rgba(217,217,217,0.24)]"
            />
          </div>

          <button
            type="button"
            className="mt-8 block text-left text-[24px] font-semibold hover:underline"
          >
            Forgot password?
          </button>

          {error && (
            <p className="mt-6 rounded-[16px] bg-red-500/20 px-5 py-3 text-center text-[18px] font-semibold text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-8 h-[104px] w-full rounded-[100px] bg-[rgba(217,217,217,0.20)] text-[36px] font-extrabold text-white transition hover:bg-[rgba(217,217,217,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Logging in..." : "Log in"}
          </button>

          <p className="mt-7 text-center text-[24px] font-normal">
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