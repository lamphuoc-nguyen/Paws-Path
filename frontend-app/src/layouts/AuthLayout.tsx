import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import Rocket from "../assets/May_Bay.svg";

type AuthLayoutProps = {
    children: ReactNode;
    authRight?: "login" | "signup" | "both";
    active?: "login" | "signup";
    showRocket?: boolean;
    showFooter?: boolean;
};

/** Pages rendered inside should give their <main> id="main-content" (skip-link target). */
export default function AuthLayout({
    children,
    authRight = "both",
    active,
    showRocket = true,
    showFooter = false,
}: AuthLayoutProps) {
    const { t } = useTranslation("landing");

    return (
        <div className="relative h-screen overflow-hidden bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)] text-white">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#C2FE47] focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
            >
                {t("skip")}
            </a>

            <SiteHeader
                variant="auth"
                authRight={authRight}
                active={active}
            />

            {showRocket && (
                <img
                    src={Rocket}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[80px] top-[165px] hidden w-[310px] lg:block"
                />
            )}

            {children}

            {showFooter && <SiteFooter variant="simple" />}
        </div>
    );
}
