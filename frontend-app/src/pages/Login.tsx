import { Link } from "react-router-dom";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";

export default function Login() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)] text-white">
      {/* HEADER */}
      <header className="h-[111px] bg-[#000843]">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between">
          <Link to="/" className="flex items-center gap-4">
            <img src={Logo} alt="Paw & Paths" className="h-[48px]" />
          </Link>

          <Link
            to="/register"
            className="text-[16px] font-medium hover:text-[#C2FE47]"
          >
            Sign up
          </Link>
        </div>
      </header>

      {/* ROCKET */}
      <img
        src={Rocket}
        alt="Rocket"
        className="pointer-events-none absolute right-[80px] top-[165px] hidden w-[310px] lg:block"
      />

      {/* CONTENT */}
      <main className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[62px]">
        {/* TOP LOGO */}
        <img src={Logo} alt="Paw & Paths" className="h-[48px]" />

        <h1 className="mt-2 text-[36px] font-extrabold leading-none">
          Log in
        </h1>

        <p className="mt-8 text-center text-[24px] font-normal">
          Enter your account information to continue your learning journey.
        </p>

        {/* FORM CARD */}
        <form className="mt-12 w-full rounded-[36px] border border-white/15 bg-white/10 px-[56px] py-[46px] shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-xl">
          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-[24px] font-normal">
              Email
            </label>

            <input
              type="email"
              placeholder="nguyenvana@paw&paths.com"
              className="h-[104px] w-full rounded-[20px] border border-white/10 bg-[rgba(217,217,217,0.20)] px-[65px] text-[24px] text-white outline-none placeholder:text-[#A6A6A6] focus:border-white/35"
            />
          </div>

          {/* PASSWORD */}
          <div className="mt-8">
            <label className="mb-2 block text-[24px] font-normal">
              Password
            </label>

            <input
              type="password"
              placeholder="••••••"
              className="h-[104px] w-full rounded-[20px] border border-white/10 bg-[rgba(217,217,217,0.20)] px-[65px] text-[24px] text-white outline-none placeholder:text-[#A6A6A6] focus:border-white/35"
            />
          </div>

          {/* FORGOT */}
          <button
            type="button"
            className="mt-8 block text-left text-[24px] font-semibold hover:underline"
          >
            Forgot password?
          </button>

          {/* BUTTON */}
          <button
            type="submit"
            className="mt-8 h-[104px] w-full rounded-[100px] bg-[rgba(217,217,217,0.20)] text-[36px] font-extrabold transition hover:bg-[rgba(217,217,217,0.28)]"
          >
            Log in
          </button>

          {/* SIGN UP */}
          <p className="mt-7 text-center text-[24px] font-normal">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}