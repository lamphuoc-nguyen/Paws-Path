import type { ReactNode } from "react";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import LandingBackground from "../components/layout/LandingBackground";

type MainLayoutProps = {
  children: ReactNode;
};

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white">
      <LandingBackground />

      <div className="relative z-10">
        <SiteHeader variant="landing" authRight="both" />

        {children}

        <SiteFooter variant="landing" />
      </div>
    </div>
  );
}