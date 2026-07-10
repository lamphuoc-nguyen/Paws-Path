import { Link } from "react-router-dom";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";

type RoleCardProps = {
    title: string;
    description: string;
    type: "parent" | "school";
    to: string;
};

function ParentIcon() {
    return (
        <svg
            width="48"
            height="44"
            viewBox="0 0 48 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white"
        >
            <path
                d="M24 3.5C27.2 3.5 29.8 6.1 29.8 9.3C29.8 12.5 27.2 15.1 24 15.1C20.8 15.1 18.2 12.5 18.2 9.3C18.2 6.1 20.8 3.5 24 3.5Z"
                fill="currentColor"
            />
            <path
                d="M9.5 41V27.5C9.5 21.9 14.1 17.3 19.7 17.3H28.3C33.9 17.3 38.5 21.9 38.5 27.5V41H31.2V28.7H16.8V41H9.5Z"
                fill="currentColor"
            />
            <path
                d="M1.5 41H46.5V35.5H1.5V41Z"
                fill="currentColor"
            />
        </svg>
    );
}

function SchoolIcon() {
    return (
        <svg
            width="48"
            height="44"
            viewBox="0 0 48 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white"
        >
            <path
                d="M7 41V10H41V41H7Z"
                fill="currentColor"
            />
            <path
                d="M15 41V27H23V41H15Z"
                fill="#304CA0"
            />
            <path
                d="M27 41V27H35V41H27Z"
                fill="#304CA0"
            />
            <path
                d="M15 16H21V22H15V16Z"
                fill="#304CA0"
            />
            <path
                d="M27 16H33V22H27V16Z"
                fill="#304CA0"
            />
            <path
                d="M3 41H45V36H3V41Z"
                fill="currentColor"
            />
            <path
                d="M19 3H29V10H19V3Z"
                fill="currentColor"
            />
        </svg>
    );
}

function ArrowRightIcon() {
    return (
        <svg
            width="31"
            height="27"
            viewBox="0 0 31 27"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white"
        >
            <path
                d="M17.5 2L29 13.5L17.5 25"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M2 13.5H28"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

function RoleCard({ title, description, type, to }: RoleCardProps) {
    return (
        <Link
            to={to}
            className="
        group
        block
        w-full
        rounded-[20px]
        bg-[rgba(217,217,217,0.20)]
        px-6
        py-2
        transition
        duration-300
        hover:bg-[rgba(217,217,217,0.28)]
        hover:scale-[1.01]
      "
        >
            <div className="flex h-[100px] items-center justify-between">
                <div className="flex items-center gap-[17px]">
                    <div
                        className="
              flex
              h-[100px]
              w-[100px]
              items-center
              justify-center
              rounded-[10px]
              bg-[rgba(217,217,217,0.20)]
            "
                    >
                        {type === "parent" ? <ParentIcon /> : <SchoolIcon />}
                    </div>

                    <div className="flex flex-col gap-2">
                        <h2
                            className="
                text-[24px]
                font-extrabold
                leading-[40px]
                text-white
              "
                        >
                            {title}
                        </h2>

                        <p
                            className="
                text-[16px]
                font-medium
                text-white
              "
                        >
                            {description}
                        </p>
                    </div>
                </div>

                <div className="transition duration-300 group-hover:translate-x-2">
                    <ArrowRightIcon />
                </div>
            </div>
        </Link>
    );
}

export default function SelectRole() {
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
                </div>
            </header>

            {/* ROCKET */}
            <img
                src={Rocket}
                alt="Rocket"
                className="
          pointer-events-none
          absolute
          right-[70px]
          top-[160px]
          hidden
          w-[330px]
          lg:block
        "
            />

            {/* MAIN */}
            <main className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[96px]">
                {/* TITLE AREA */}
                <div className="flex flex-col items-center text-center">
                    <img
                        src={Logo}
                        alt="PAW&PATHS"
                        className="h-[48px] object-contain"
                    />

                    <h1
                        className="
              mt-2
              text-center
              text-[36px]
              font-extrabold
              leading-[1.15]
              text-white
            "
                    >
                        What role would you like to apply for?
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
                        Choose the right role to start with the right experience for you.
                    </p>
                </div>

                {/* ROLE CARDS */}
                <section className="mt-[54px] flex w-full max-w-[815px] flex-col gap-9">
                    <RoleCard
                        title="Parent"
                        description="Track your child's learning progress"
                        type="parent"
                        to="/register/parent"
                    />

                    <RoleCard
                        title="School"
                        description="Manage students, classes, and reports"
                        type="school"
                        to="/register/school"
                    />
                </section>

                {/* BOTTOM LINK */}
                <p className="mt-[51px] text-center text-[24px] font-normal text-white">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold hover:underline">
                        Log in
                    </Link>
                </p>
            </main>
        </div>
    );
}