import Header from "../components/layout/Header";

import type { LayoutProps } from "../types/layout";

const AuthLayout = ({ children }: LayoutProps) => {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#040B45] via-[#0D2E91] to-[#1894F5]">

            <div className="absolute left-0 top-0 h-[500px] w-[500px] rounded-full bg-blue-500/40 blur-[180px]" />

            <div className="absolute bottom-0 right-0 h-[450px] w-[450px] rounded-full bg-cyan-500/30 blur-[180px]" />

            <Header />

            <div className="relative z-10 mt-24 w-full px-5">
                {children}
            </div>

        </div>
    );
};

export default AuthLayout;