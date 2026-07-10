import { Link, useNavigate } from "react-router-dom";
import { Globe2 } from "lucide-react";

import Logo from "../../../assets/LOGO.svg";
import { useAuth } from "../../../context/AuthContext";

type ParentDashboardHeaderProps = {
    fullName: string;
    avatarText: string;
};

export default function ParentDashboardHeader({
    fullName,
    avatarText,
}: ParentDashboardHeaderProps) {
    const navigate = useNavigate();
    const { logout } = useAuth();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <header className="h-[110px] bg-[#000843] text-white">
            <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
                <Link to="/" className="flex items-center">
                    <img src={Logo} alt="PAW&PATHS" className="h-[58px]" />
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-[16px] md:flex">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-b from-[#8DD7FF] to-[#1455E2] font-extrabold">
                            {avatarText}
                        </span>
                        {fullName}
                    </div>

                    <span className="rounded-full bg-[#C2FE47] px-7 py-2 text-[16px] font-semibold text-[#002DAC]">
                        Parent
                    </span>

                    <Globe2 size={28} className="text-[#C2FE47]" />

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-full border border-white/40 px-5 py-2 text-[14px] font-semibold transition hover:bg-white hover:text-[#000843]"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}