import type { ReactNode } from "react";

import Logo from "../../assets/LOGO.svg";

export type SidebarItem<T extends string = string> = {
    key: T;
    label: string;
    icon: ReactNode;
};

type DashboardSidebarProps<T extends string = string> = {
    items: SidebarItem<T>[];
    activeKey: T;
    onChange: (key: T) => void;
    profileName: string;
    profileRole: string;
    avatarText?: string;
    onLogout?: () => void;
};

export default function DashboardSidebar<T extends string>({
    items,
    activeKey,
    onChange,
    profileName,
    profileRole,
    avatarText = "F",
    onLogout,
}: DashboardSidebarProps<T>) {
    return (
        <aside className="w-[395px] shrink-0 bg-[#090F43] px-[72px] py-[46px] text-white flex flex-col sticky top-0 h-screen overflow-hidden">
            <img
                src={Logo}
                alt="PAW&PATHS"
                className="h-[48px] object-contain shrink-0 self-start"
            />

            <nav className="mt-[40px] flex flex-col gap-[16px] shrink-0">
                {items.map((item) => {
                    const isActive = item.key === activeKey;

                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => onChange(item.key)}
                            className={`flex h-[54px] w-[247px] items-center gap-3 rounded-[8px] border px-5 text-left text-[16px] font-extrabold transition ${isActive
                                    ? "border-[#C2FE47] bg-white/20 shadow-[0_0_0_1px_#C2FE47]"
                                    : "border-white/15 bg-white/20 hover:border-[#C2FE47]/70"
                                }`}
                        >
                            {item.icon}
                            <span className="truncate">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Spacer để tự động ép phần dưới xuống mà không gây scroll */}
            <div className="flex-1" />

            <div className="mt-8 h-px w-[250px] bg-white/25 shrink-0" />

            <div className="mt-8 flex items-center gap-4">
                <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-gradient-to-b from-[#75D6FF] to-[#2667F2] text-[32px] font-extrabold">
                    {avatarText}
                </div>

                <div>
                    <div className="text-[16px] font-extrabold">
                        {profileName}
                    </div>

                    <div className="text-[11px] font-medium">
                        {profileRole}
                    </div>
                </div>
            </div>

            {onLogout && (
                <button
                    type="button"
                    onClick={onLogout}
                    className="mt-8 rounded-full border border-white/30 px-6 py-2 text-[14px] font-semibold transition hover:bg-white hover:text-[#090F43]"
                >
                    Logout
                </button>
            )}
        </aside>
    );
}