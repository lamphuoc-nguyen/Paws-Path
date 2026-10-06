import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import Logo from "../assets/LOGO.svg";
import Earth from "../assets/Erth.webp";
import LanguageSwitcher from "../components/ui/LanguageSwitcher";

type AuthLayoutProps = {
    /** Brand panel headline and the line under it. */
    sideTitle: string;
    sideText: string;
    /** Extra brand-panel content under the text (e.g. who can log in). */
    sideExtra?: ReactNode;
    /** Top-left link (Home, Back, Change role). */
    back: { to: string; label: string };
    /** Shown before the language switch, e.g. "Have an account? Log in". */
    topRight?: ReactNode;
    children: ReactNode;
};

/**
 * Split screen for log in and sign up: a dark brand panel beside the form.
 * These pages never scroll (project rule): the shell is exactly one window tall, the Earth art
 * hides on short windows, and below lg the panel shrinks to a logo bar so the form gets the room.
 */
export default function AuthLayout({ sideTitle, sideText, sideExtra, back, topRight, children }: AuthLayoutProps) {
    const { t } = useTranslation("landing");

    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-surface text-ink lg:flex-row">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
            >
                {t("skip")}
            </a>

            <aside className="flex shrink-0 flex-col justify-between gap-4 overflow-hidden bg-[#000843] px-5 py-3.5 text-white lg:w-[440px] lg:px-12 lg:py-8">
                <Link
                    to="/"
                    className="self-start rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <img src={Logo} alt={t("header.logoAlt")} className="h-8 w-auto lg:h-9" />
                </Link>

                <img
                    src={Earth}
                    alt=""
                    aria-hidden="true"
                    className="hidden h-[340px] w-auto shrink-0 self-center object-contain lg:block [@media(max-height:700px)]:!hidden"
                />

                <div className="hidden max-w-[420px] flex-col gap-3 lg:flex">
                    <h2 className="text-[36px] font-extrabold leading-[1.02] tracking-[-0.4px]">{sideTitle}</h2>
                    <p className="text-base leading-snug text-white/80">{sideText}</p>
                    {sideExtra}
                </div>
            </aside>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 px-5 pb-5 pt-3 lg:px-12 lg:py-6">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        to={back.to}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-md text-[15px] font-bold text-brand-600 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                    >
                        <ChevronLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                        {back.label}
                    </Link>
                    <div className="flex items-center gap-4">
                        {topRight}
                        <LanguageSwitcher />
                    </div>
                </div>

                <main id="main-content" className="flex min-h-0 flex-1 items-center justify-center">
                    {children}
                </main>
            </div>
        </div>
    );
}
