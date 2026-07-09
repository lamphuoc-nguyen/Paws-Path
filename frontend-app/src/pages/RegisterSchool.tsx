import { Link } from "react-router-dom";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";

type RegisterInputProps = {
  label: string;
  placeholder: string;
  type?: string;
};

function RegisterInput({
  label,
  placeholder,
  type = "text",
}: RegisterInputProps) {
  return (
    <div className="w-full">
      <label className="mb-2 block text-[24px] font-normal text-white">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        className="
          h-[104px]
          w-full
          rounded-[20px]
          border
          border-white/10
          bg-[rgba(217,217,217,0.20)]
          px-[65px]
          text-[24px]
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

export default function RegisterSchool() {
  return (
    <div
      className="
        relative
        min-h-screen
        overflow-x-hidden
        bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]
        text-white
      "
    >
      {/* HEADER */}
      <header className="h-[111px] bg-[#000843]">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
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
          top-[170px]
          hidden
          w-[345px]
          opacity-80
          lg:block
        "
      />

      {/* MAIN */}
      <main className="relative z-10 mx-auto flex max-w-[920px] flex-col items-center px-6 pt-[96px] pb-[140px]">
        {/* TITLE */}
        <section className="flex flex-col items-center text-center">
          <img
            src={Logo}
            alt="PAW&PATHS"
            className="h-[48px] object-contain"
          />

          <h1
            className="
              mt-2
              text-[36px]
              font-extrabold
              uppercase
              leading-[1.15]
              text-white
            "
          >
            Register a{" "}
            <span className="text-[#FB50DA]">
              School Account
            </span>
          </h1>

          <p
            className="
              mt-8
              text-center
              text-[24px]
              font-normal
              text-white
            "
          >
            Manage students, classes, and reports all within a single dashboard.
          </p>
        </section>

        {/* FORM CARD */}
        <form
          className="
            mt-[54px]
            w-full
            max-w-[815px]
            rounded-[36px]
            border
            border-white/15
            bg-white/10
            px-[56px]
            py-[46px]
            shadow-[0_25px_80px_rgba(0,0,0,0.22)]
            backdrop-blur-xl
          "
        >
          <div className="flex flex-col gap-8">
            <RegisterInput
              label="School name"
              placeholder="FPT University"
            />

            <RegisterInput
              label="School email"
              placeholder="lienhe@fpt.edu.vn"
              type="email"
            />

            <RegisterInput
              label="Password"
              placeholder="••••••"
              type="password"
            />

            <RegisterInput
              label="Confirm password"
              placeholder="••••••"
              type="password"
            />

            <RegisterInput
              label="School address"
              placeholder="No., street, district, city/province"
            />

            <RegisterInput
              label="Contact person"
              placeholder="Full name"
            />

            <RegisterInput
              label="Phone number"
              placeholder="0901 234 567"
              type="tel"
            />
          </div>

          <button
            type="submit"
            className="
              mt-10
              h-[104px]
              w-full
              rounded-[100px]
              bg-[rgba(217,217,217,0.20)]
              text-[36px]
              font-extrabold
              text-white
              transition
              hover:bg-[rgba(217,217,217,0.28)]
              active:scale-[0.99]
            "
          >
            Create account
          </button>

          <p className="mt-7 text-center text-[24px] font-normal text-white">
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