import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";
import SiteHeader from "../components/layout/SiteHeader";
import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../constants/routes";

type RoleCardProps = {
    title: string;
    description: string;
    type: "parent" | "school";
    to: string;
};

const SVG_PROPS = {
    width: 48,
    height: 44,
    viewBox: "0 0 48 44",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
    focusable: false,
    className: "text-white",
} as const;

function ParentIcon() {
    return (
        <svg {...SVG_PROPS}>
            <path
                d="M24 3.5C27.2 3.5 29.8 6.1 29.8 9.3C29.8 12.5 27.2 15.1 24 15.1C20.8 15.1 18.2 12.5 18.2 9.3C18.2 6.1 20.8 3.5 24 3.5Z"
                fill="currentColor"
            />
            <path
                d="M9.5 41V27.5C9.5 21.9 14.1 17.3 19.7 17.3H28.3C33.9 17.3 38.5 21.9 38.5 27.5V41H31.2V28.7H16.8V41H9.5Z"
                fill="currentColor"
            />
            <path d="M1.5 41H46.5V35.5H1.5V41Z" fill="currentColor" />
        </svg>
    );
}

function SchoolIcon() {
    return (
        <svg {...SVG_PROPS}>
            <path d="M7 41V10H41V41H7Z" fill="currentColor" />
            <path d="M15 41V27H23V41H15Z" fill="#304CA0" />
            <path d="M27 41V27H35V41H27Z" fill="#304CA0" />
            <path d="M15 16H21V22H15V16Z" fill="#304CA0" />
            <path d="M27 16H33V22H27V16Z" fill="#304CA0" />
            <path d="M3 41H45V36H3V41Z" fill="currentColor" />
            <path d="M19 3H29V10H19V3Z" fill="currentColor" />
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
            aria-hidden="true"
            focusable="false"
            className="h-6 w-6 text-white sm:h-[27px] sm:w-[31px]"
        >
            <path
                d="M17.5 2L29 13.5L17.5 25"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M2 13.5H28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
    );
}

function RoleCard({ title, description, type, to }: RoleCardProps) {
    return (
        <Link
            to={to}
            className="group block w-full rounded-[20px] bg-[rgba(217,217,217,0.20)] px-4 py-2 transition duration-300 hover:scale-[1.01] hover:bg-[rgba(217,217,217,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47] sm:px-6"
        >
            <div className="flex min-h-[100px] items-center justify-between gap-3">
                <div className="flex items-center gap-3 sm:gap-[17px]">
                    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[10px] bg-[rgba(217,217,217,0.20)] sm:h-[100px] sm:w-[100px]">
                        {type === "parent" ? <ParentIcon /> : <SchoolIcon />}
                    </div>

                    <div className="flex flex-col gap-1 sm:gap-2">
                        <h2 className="text-[20px] font-extrabold leading-8 text-white sm:text-[24px] sm:leading-[40px]">
                            {title}
                        </h2>

                        <p className="text-[15px] font-medium text-white sm:text-[16px]">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="shrink-0 transition duration-300 group-hover:translate-x-2">
                    <ArrowRightIcon />
                </div>
            </div>
        </Link>
    );
}

export default function SelectRole() {
    const { t } = useTranslation("auth");
    const { user } = useAuth();

    if (user) {
        return <Navigate to={roleRedirectMap[user.role]} replace />;
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)] text-white">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#C2FE47] focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
            >
                {t("skip", { ns: "landing" })}
            </a>

            <SiteHeader variant="auth" authRight="login" />

            {/* ROCKET (decorative) */}
            <img
                src={Rocket}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[70px] top-[160px] hidden w-[330px] lg:block"
            />

            <main
                id="main-content"
                className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-4 pb-16 pt-10 sm:px-6 md:pt-[96px]"
            >
                {/* TITLE AREA */}
                <div className="flex flex-col items-center text-center">
                    <img
                        src={Logo}
                        alt=""
                        aria-hidden="true"
                        className="h-[48px] object-contain"
                    />

                    <h1 className="mt-2 text-center text-[28px] font-extrabold leading-[1.15] text-white md:text-[36px]">
                        {t("selectRole.title")}
                    </h1>

                    <p className="mt-6 text-center text-[18px] font-normal text-white md:mt-8 md:text-[24px]">
                        {t("selectRole.subtitle")}
                    </p>
                </div>

                {/* ROLE CARDS */}
                <section className="mt-10 flex w-full max-w-[815px] flex-col gap-6 md:mt-[54px] md:gap-9">
                    <RoleCard
                        title={t("selectRole.parentTitle")}
                        description={t("selectRole.parentDesc")}
                        type="parent"
                        to="/register/parent"
                    />

                    <RoleCard
                        title={t("selectRole.schoolTitle")}
                        description={t("selectRole.schoolDesc")}
                        type="school"
                        to="/register/school"
                    />
                </section>

                {/* BOTTOM LINK */}
                <p className="mt-10 text-center text-[18px] font-normal text-white md:mt-[51px] md:text-[24px]">
                    {t("selectRole.haveAccount")}{" "}
                    <Link
                        to="/login"
                        className="inline-block py-2 font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C2FE47]"
                    >
                        {t("selectRole.logIn")}
                    </Link>
                </p>
            </main>
        </div>
    );
}
