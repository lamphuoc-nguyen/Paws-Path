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
        <div className="min-h-screen bg-[#F4F6FF] text-black">
            <div className="flex min-h-[calc(100vh-76px)]">
                {sidebar}

                <main className="flex-1 px-[34px] py-[46px] pb-[130px]">
                    {children}
                </main>
            </div>

            <SiteFooter variant="simple" />
        </div>
    );
}