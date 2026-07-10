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
        <aside className="w-[395px] shrink-0 bg-[#090F43] px-[72px] py-[46px] text-white">
            <img
                src={Logo}
                alt="PAW&PATHS"
                className="h-[48px] object-contain"
            />

            <nav className="mt-[62px] flex flex-col gap-[37px]">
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
                            {item.label}
                        </button>
                    );
                })}
            </nav>

            <div className="mt-[166px] h-px w-[250px] bg-white/25" />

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