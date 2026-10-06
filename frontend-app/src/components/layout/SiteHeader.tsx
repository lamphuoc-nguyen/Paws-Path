import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import Logo from "../../assets/LOGO.svg";
import LanguageSwitcher from "../ui/LanguageSwitcher";

import { useAuth } from "../../context/AuthContext";
import { roleRedirectMap } from "../../constants/routes";

type HeaderVariant = "landing" | "auth";

type SiteHeaderProps = {
    variant?: HeaderVariant;
    authRight?: "login" | "signup" | "both";
    active?: "login" | "signup";
};

const FOCUS =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47]";
const LINK = `inline-flex min-h-[44px] items-center whitespace-nowrap transition hover:text-[#C2FE47] ${FOCUS}`;

/* With section links the bar needs more room (Vietnamese labels are wider), so it switches to the
   menu button below lg instead of md. Full class names, so Tailwind can see them. */
const BAR = {
    nav: { show: "hidden lg:flex", hide: "lg:hidden" },
    plain: { show: "hidden md:flex", hide: "md:hidden" },
} as const;

const NAV = [
    { href: "#features", key: "features" },
    { href: "#pricing", key: "pricing" },
    { href: "#faq", key: "faq" },
] as const;

export default function SiteHeader({
    variant = "landing",
    authRight = "both",
    active,
}: SiteHeaderProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation("landing");
    const { t: tc } = useTranslation();
    const { user, isAuthenticated, logout } = useAuth();

    const [menuOpen, setMenuOpen] = useState(false);
    const menuId = useId();
    const toggleRef = useRef<HTMLButtonElement>(null);

    // Close the mobile panel on navigation and on Escape.
    const [menuPath, setMenuPath] = useState(location.pathname);
    if (menuPath !== location.pathname) {
        setMenuPath(location.pathname);
        setMenuOpen(false);
    }

    useEffect(() => {
        if (!menuOpen) return;
        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setMenuOpen(false);
                toggleRef.current?.focus();
            }
        }
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    const showLogin = authRight === "login" || authRight === "both";
    const showSignup = authRight === "signup" || authRight === "both";
    const showNav = variant === "landing";
    const bar = showNav ? BAR.nav : BAR.plain;

    function handleLogout() {
        setMenuOpen(false);
        logout();
        navigate("/login");
    }

    const roleLabel = user ? t(`header.roles.${user.role}`) : "";
    const dashboardPath = user ? roleRedirectMap[user.role] : "/login";

    const loginClass = (isActive: boolean) =>
        `${LINK} ${isActive ? "text-[#C2FE47]" : "text-white"}`;

    return (
        <header className="relative z-40 h-[111px] bg-[#000843] text-white">
            {/* With section links: three columns, so the links stay centred on the page whatever the
                language makes the logo and button widths (the side columns grow only if they must). */}
            <div
                className={`flex h-full w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 2xl:px-16 ${
                    showNav ? "lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8" : ""
                }`}
            >
                {/* Logo goes to the landing page only; it never logs out. */}
                <Link
                    to="/"
                    className={`flex shrink-0 items-center gap-4 justify-self-start rounded-md ${FOCUS}`}
                >
                    <img
                        src={Logo}
                        alt={t("header.logoAlt")}
                        className="h-10 object-contain sm:h-[48px]"
                    />
                </Link>

                {showNav && (
                    <nav
                        aria-label={tc("mainNavigation")}
                        className={`${bar.show} items-center gap-8 text-[14px] font-medium xl:gap-12 xl:text-[16px]`}
                    >
                        {NAV.map((item) => (
                            <a key={item.key} href={item.href} className={LINK}>
                                {t(`header.nav.${item.key}`)}
                            </a>
                        ))}
                    </nav>
                )}

                <div className="flex items-center gap-3 justify-self-end whitespace-nowrap text-[16px] font-medium xl:gap-6">
                    {/* Desktop actions */}
                    <div className={`${bar.show} items-center gap-3 xl:gap-6`}>
                        {isAuthenticated && user ? (
                            <>
                                <Link
                                    to={dashboardPath}
                                    className={`inline-flex min-h-[44px] items-center rounded-full bg-white/15 px-4 text-white transition hover:bg-white/25 xl:px-5 ${FOCUS}`}
                                >
                                    {t("header.dashboard")}
                                </Link>

                                <div className="hidden items-center gap-2 rounded-full bg-white/20 px-3 py-1 xl:flex">
                                    <span
                                        aria-hidden="true"
                                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3EA7FE] text-[14px] font-bold text-white"
                                    >
                                        {user.avatarText}
                                    </span>
                                    <span className="text-[14px]">{user.fullName}</span>
                                </div>

                                {roleLabel && (
                                    <span className="hidden rounded-full bg-[#C2FE47] px-5 py-2 font-semibold text-black xl:inline">
                                        {roleLabel}
                                    </span>
                                )}

                                {/* Icon only below xl: with the text, the signed-in group outgrew its column
                                    and pushed the section links off centre (worst in Vietnamese). */}
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    aria-label={t("header.logout")}
                                    title={t("header.logout")}
                                    className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/40 px-3 text-white transition hover:bg-white hover:text-[#000843] xl:px-5 ${FOCUS}`}
                                >
                                    <LogOut className="h-4 w-4 xl:hidden" aria-hidden="true" />
                                    <span className="hidden xl:inline">{t("header.logout")}</span>
                                </button>
                            </>
                        ) : (
                            <>
                                {showLogin && (
                                    <Link
                                        to="/login"
                                        aria-current={active === "login" ? "page" : undefined}
                                        className={loginClass(active === "login")}
                                    >
                                        {t("header.login")}
                                    </Link>
                                )}
                                {showSignup && (
                                    <Link
                                        to="/register"
                                        aria-current={active === "signup" ? "page" : undefined}
                                        className={loginClass(active === "signup")}
                                    >
                                        {t("header.signup")}
                                    </Link>
                                )}
                            </>
                        )}
                    </div>

                    <LanguageSwitcher tone="dark" />

                    {/* Mobile menu toggle */}
                    <button
                        ref={toggleRef}
                        type="button"
                        aria-expanded={menuOpen}
                        aria-controls={menuId}
                        aria-label={menuOpen ? tc("closeMenu") : tc("openMenu")}
                        onClick={() => setMenuOpen((open) => !open)}
                        className={`flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 ${bar.hide} ${FOCUS}`}
                    >
                        {menuOpen ? (
                            <X className="h-6 w-6" aria-hidden="true" />
                        ) : (
                            <Menu className="h-6 w-6" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile panel */}
            {menuOpen && (
                <div
                    id={menuId}
                    className={`absolute inset-x-0 top-full border-t border-white/10 bg-[#000843] px-4 pb-5 pt-2 shadow-xl sm:px-6 ${bar.hide}`}
                >
                    {showNav && (
                        <nav
                            aria-label={tc("mainNavigation")}
                            className="flex flex-col text-[16px] font-medium"
                        >
                            {NAV.map((item) => (
                                <a
                                    key={item.key}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className={`${LINK} w-full`}
                                >
                                    {t(`header.nav.${item.key}`)}
                                </a>
                            ))}
                        </nav>
                    )}

                    <div
                        className={`flex flex-col text-[16px] font-medium ${showNav ? "mt-2 border-t border-white/10 pt-2" : ""}`}
                    >
                        {isAuthenticated && user ? (
                            <>
                                <p className="py-2 text-[14px] text-white/85">
                                    {user.fullName}
                                    {roleLabel ? ` · ${roleLabel}` : ""}
                                </p>
                                <Link to={dashboardPath} className={`${LINK} w-full`}>
                                    {t("header.dashboard")}
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className={`${LINK} w-full text-left`}
                                >
                                    {t("header.logout")}
                                </button>
                            </>
                        ) : (
                            <>
                                {showLogin && (
                                    <Link to="/login" className={`${loginClass(active === "login")} w-full`}>
                                        {t("header.login")}
                                    </Link>
                                )}
                                {showSignup && (
                                    <Link to="/register" className={`${loginClass(active === "signup")} w-full`}>
                                        {t("header.signup")}
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
