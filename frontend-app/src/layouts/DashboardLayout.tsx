import type { ReactNode } from "react";

import SiteFooter from "../components/layout/SiteFooter";

type DashboardLayoutProps = {
    sidebar: ReactNode;
    children: ReactNode;
};

export default function DashboardLayout({
    sidebar,
    children,
}: DashboardLayoutProps) {
    return (
        <div className="flex min-h-screen bg-[#F4F6FF] text-black">
            {sidebar}

            <div className="flex flex-col flex-1">
                <main className="flex-1 px-[34px] py-[46px] pb-[130px]">
                    {children}
                </main>

                <SiteFooter variant="simple" />
            </div>
        </div>
    );
}