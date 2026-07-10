import type { ReactNode } from "react";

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

export default function AuthLayout({
    children,
    authRight = "both",
    active,
    showRocket = true,
    showFooter = false,
}: AuthLayoutProps) {
    return (
        <div className="relative h-screen overflow-hidden bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)] text-white">
            <SiteHeader
                variant="auth"
                authRight={authRight}
                active={active}
            />

            {showRocket && (
                <img
                    src={Rocket}
                    alt="Rocket"
                    className="pointer-events-none absolute right-[80px] top-[165px] hidden w-[310px] lg:block"
                />
            )}

            {children}

            {showFooter && <SiteFooter variant="simple" />}
        </div>
    );
}