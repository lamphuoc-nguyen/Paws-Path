import { Link } from "react-router-dom";
import Logo from "../../assets/LOGO.svg";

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
    const showLogin = authRight === "login" || authRight === "both";
    const showSignup = authRight === "signup" || authRight === "both";

    return (
        <header className="h-[111px] bg-[#000843] text-white">
            <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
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

                    {variant === "landing" && (
                        <button
                            type="button"
                            aria-label="language"
                            className="hidden h-6 w-6 items-center justify-center rounded-full md:flex"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-6 w-6 text-[#C2FE47]"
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
                    )}
                </div>
            </div>
        </header>
    );
}