import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import LandingBackground from "../components/layout/LandingBackground";

type MainLayoutProps = {
  children: ReactNode;
};

export default function MainLayout({ children }: MainLayoutProps) {
  const { t } = useTranslation("landing");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#C2FE47] focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
      >
        {t("skip")}
      </a>

      <LandingBackground />

      <div className="relative z-10">
        <SiteHeader variant="landing" authRight="both" />

        <main id="main-content">{children}</main>

        <SiteFooter variant="landing" />
      </div>
    </div>
  );
}
