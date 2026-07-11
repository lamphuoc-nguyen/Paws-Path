import { Link, useNavigate } from "react-router-dom";
import Logo from "../../assets/LOGO.svg";

import { useAuth } from "../../context/AuthContext";
import { roleRedirectMap } from "../../constants/routes";

type HeaderVariant = "landing" | "auth";

type SiteHeaderProps = {
    variant?: HeaderVariant;
    authRight?: "login" | "signup" | "both";
    active?: "login" | "signup";
};

export default function SiteHeader({
    variant = "landing",
    authRight = "both",
    active,
}: SiteHeaderProps) {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();

    const showLogin = authRight === "login" || authRight === "both";
    const showSignup = authRight === "signup" || authRight === "both";

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const roleLabel =
        user?.role === "PARENT"
            ? "Parent"
            : user?.role === "SCHOOL"
                ? "School"
                : user?.role === "TEACHER"
                    ? "Teacher"
                    : "";

    const dashboardPath = user ? roleRedirectMap[user.role] : "/login";

    return (
        <header className="h-[111px] bg-[#000843] text-white">
            <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
                {/* LOGO: chỉ về landing, KHÔNG logout */}
                <Link to="/" className="flex items-center gap-4">
                    <img
                        src={Logo}
                        alt="PAW&PATHS"
                        className="h-[48px] object-contain"
                    />
                </Link>

                {variant === "landing" && (
                    <nav className="hidden items-center gap-12 text-[14px] font-medium md:flex">
                        <a href="#features" className="transition hover:text-[#C2FE47]">
                            Features
                        </a>

                        <a href="#services" className="transition hover:text-[#C2FE47]">
                            Service
                        </a>

                        <a href="#school" className="transition hover:text-[#C2FE47]">
                            School
                        </a>
                    </nav>
                )}

                <div className="flex items-center gap-6 text-[16px] font-medium">
                    {isAuthenticated && user ? (
                        <>
                            <Link
                                to={dashboardPath}
                                className="rounded-full bg-white/15 px-5 py-2 text-white transition hover:bg-white/25"
                            >
                                Dashboard
                            </Link>

                            <div className="flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3EA7FE] text-[14px] font-bold text-white">
                                    {user.avatarText}
                                </span>

                                <span className="text-[14px]">
                                    {user.fullName}
                                </span>
                            </div>

                            <span className="rounded-full bg-[#C2FE47] px-5 py-2 font-semibold text-black">
                                {roleLabel}
                            </span>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full border border-white/40 px-5 py-2 text-white transition hover:bg-white hover:text-[#000843]"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            {showLogin && (
                                <Link
                                    to="/login"
                                    className={`transition hover:text-[#C2FE47] ${active === "login" ? "text-[#C2FE47]" : "text-white"
                                        }`}
                                >
                                    Log in
                                </Link>
                            )}

                            {showSignup && (
                                <Link
                                    to="/register"
                                    className={`transition hover:text-[#C2FE47] ${active === "signup" ? "text-[#C2FE47]" : "text-white"
                                        }`}
                                >
                                    Sign up
                                </Link>
                            )}
                        </>
                    )}

                    <button
                        type="button"
                        aria-label="language"
                        className="hidden h-7 w-7 items-center justify-center rounded-full md:flex"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-7 w-7 text-[#C2FE47]"
                        >
                            <path
                                d="M12 22C17.5228 22 22 17.5228 22 12C22 6.4772 17.5228 2 12 2C6.4772 2 2 6.4772 2 12C2 17.5228 6.4772 22 12 22Z"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                            <path
                                d="M2 12H22"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                            <path
                                d="M12 2C14.5 4.7 15.8 8 15.8 12C15.8 16 14.5 19.3 12 22C9.5 19.3 8.2 16 8.2 12C8.2 8 9.5 4.7 12 2Z"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </header>
    );
}