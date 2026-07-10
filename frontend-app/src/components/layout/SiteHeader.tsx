import { Link } from "react-router-dom";
import Logo from "../../assets/LOGO.svg";

export default function SiteHeader() {
    return (
        <header className="h-[84px] bg-[#000843] text-white">
            <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
                <Link to="/" className="flex items-center">
                    <img src={Logo} alt="PAW&PATHS" className="h-[48px]" />
                </Link>

                <nav className="hidden items-center gap-12 text-[14px] font-medium md:flex">
                    <a href="#features" className="hover:text-[#C2FE47]">Features</a>
                    <a href="#services" className="hover:text-[#C2FE47]">Service</a>
                    <a href="#school" className="hover:text-[#C2FE47]">School</a>
                </nav>

                <div className="flex items-center gap-6 text-[16px] font-medium">
                    <Link to="/login" className="text-[#C2FE47] hover:text-white">
                        Log in
                    </Link>

                    <Link to="/register" className="hover:text-[#C2FE47]">
                        Sign up
                    </Link>

                    <button className="hidden h-6 w-6 rounded-full border border-white/40 md:block" />
                </div>
            </div>
        </header>
    );
}