import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

import type { LayoutProps } from "../types/layout";

const MainLayout = ({ children }: LayoutProps) => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#040B45] via-[#0D2E91] to-[#1793F4]">

            {/* Blur Background */}

            <div className="absolute -left-52 top-0 h-[500px] w-[500px] rounded-full bg-blue-500/40 blur-[180px]" />

            <div className="absolute bottom-0 right-0 h-[450px] w-[450px] rounded-full bg-cyan-400/30 blur-[180px]" />

            <Header />

            <main className="relative z-10 pt-32">
                {children}
            </main>

            <Footer />

        </div>
    );
};

export default MainLayout;