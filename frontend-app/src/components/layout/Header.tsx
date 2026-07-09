import { Link, NavLink } from "react-router-dom";
import { HiOutlineMenuAlt3 } from "react-icons/hi";

const Header = () => {
    return (
        <header className="fixed top-0 left-0 z-50 w-full">
            <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between rounded-full border border-white/10 bg-white/10 px-8 py-4 backdrop-blur-xl">

                {/* Logo */}

                <Link
                    to="/"
                    className="flex items-center gap-3"
                >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-300 text-xl font-bold">
                        🐾
                    </div>

                    <h1 className="text-2xl font-bold text-white">
                        PawPath
                    </h1>
                </Link>

                {/* Menu */}

                <nav className="hidden gap-10 lg:flex">
                    <NavLink
                        to="/"
                        className="text-white transition hover:text-lime-300"
                    >
                        Home
                    </NavLink>

                    <a
                        href="#feature"
                        className="text-white transition hover:text-lime-300"
                    >
                        Features
                    </a>

                    <a
                        href="#pricing"
                        className="text-white transition hover:text-lime-300"
                    >
                        Pricing
                    </a>

                    <a
                        href="#faq"
                        className="text-white transition hover:text-lime-300"
                    >
                        FAQ
                    </a>
                </nav>

                {/* Right */}

                <div className="hidden gap-4 lg:flex">

                    <Link
                        to="/login"
                        className="rounded-full border border-white/20 px-6 py-3 text-white transition hover:bg-white/10"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="rounded-full bg-lime-300 px-6 py-3 font-semibold transition hover:scale-105"
                    >
                        Sign Up
                    </Link>

                </div>

                <button className="text-4xl text-white lg:hidden">
                    <HiOutlineMenuAlt3 />
                </button>

            </div>
        </header>
    );
};

export default Header;