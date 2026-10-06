import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, GraduationCap, Info, Users } from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import { AuthHeading, HaveAccount } from "../components/auth/AuthParts";
import { useAuth } from "../context/AuthContext";
import { roleRedirectMap } from "../constants/routes";

type RoleCardProps = {
    title: string;
    description: string;
    action: string;
    icon: ReactNode;
    iconClass: string;
    to: string;
};

function RoleCard({ title, description, action, icon, iconClass, to }: RoleCardProps) {
    return (
        <Link
            to={to}
            className="group flex flex-col gap-3 rounded-[22px] border-[3px] border-[#CDD3EC] bg-white p-5 text-ink shadow-[0_5px_0_#CDD3EC] transition hover:-translate-y-0.5 hover:border-[#000843] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-brand-600"
        >
            <span
                aria-hidden="true"
                className={`flex h-[50px] w-[50px] items-center justify-center rounded-[14px] border-[3px] border-[#000843] text-[#000843] [&>svg]:h-6 [&>svg]:w-6 ${iconClass}`}
            >
                {icon}
            </span>
            <span className="flex flex-col gap-0.5">
                <span className="font-display text-2xl font-extrabold leading-tight">{title}</span>
                <span className="text-[15px] leading-snug text-[#4A5172]">{description}</span>
            </span>
            <span className="mt-auto inline-flex items-center gap-1.5 font-extrabold text-brand-600">
                {action}
                <ArrowRight className="h-[18px] w-[18px] transition group-hover:translate-x-1" strokeWidth={2.5} aria-hidden="true" />
            </span>
        </Link>
    );
}

export default function SelectRole() {
    const { t } = useTranslation("auth");
    const { user } = useAuth();

    if (user) {
        return <Navigate to={roleRedirectMap[user.role]} replace />;
    }

    return (
        <AuthLayout
            sideTitle={t("side.selectRole.title")}
            sideText={t("side.selectRole.text")}
            back={{ to: "/login", label: t("layout.back") }}
            topRight={<HaveAccount />}
        >
            <div className="flex w-full max-w-[560px] flex-col gap-5">
                <AuthHeading step={t("selectRole.step")} title={t("selectRole.title")} subtitle={t("selectRole.subtitle")} />

                <div className="grid grid-cols-2 gap-3.5">
                    <RoleCard
                        title={t("selectRole.parentTitle")}
                        description={t("selectRole.parentDesc")}
                        action={t("selectRole.continue")}
                        icon={<Users strokeWidth={2.2} />}
                        iconClass="bg-accent"
                        to="/register/parent"
                    />
                    <RoleCard
                        title={t("selectRole.schoolTitle")}
                        description={t("selectRole.schoolDesc")}
                        action={t("selectRole.continue")}
                        icon={<GraduationCap strokeWidth={2.2} />}
                        iconClass="bg-brand-400"
                        to="/register/school"
                    />
                </div>

                <p className="flex items-start gap-3 rounded-2xl bg-[#E3E7F7] px-4 py-3 text-[15px] leading-snug text-[#2A3058]">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" strokeWidth={2.4} aria-hidden="true" />
                    <span>
                        <strong>{t("selectRole.noteTitle")}</strong> {t("selectRole.noteText")}
                    </span>
                </p>
            </div>
        </AuthLayout>
    );
}
