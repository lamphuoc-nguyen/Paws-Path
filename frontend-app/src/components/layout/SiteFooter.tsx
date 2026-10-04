import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Logo from "../../assets/LOGO.svg";
import { useToast } from "../ui/Toast";

type SiteFooterProps = {
    variant?: "landing" | "simple";
};

const FOCUS =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47]";

type FooterItem = { key: string; to?: string; href?: string };

const PRODUCT: FooterItem[] = [
    { key: "home", to: "/" },
    { key: "features", href: "#features" },
    { key: "pricing", href: "#pricing" },
    { key: "forSchools", to: "/register/school" },
];
// No pages exist for these yet: shown as plain (non-interactive) text.
const COMPANY: FooterItem[] = [{ key: "aboutUs" }, { key: "blog" }, { key: "contact" }];
const LEGAL: FooterItem[] = [{ key: "terms" }, { key: "privacy" }, { key: "cookies" }];

export default function SiteFooter({ variant = "landing" }: SiteFooterProps) {
    const { t } = useTranslation("landing");

    if (variant === "simple") {
        return (
            <footer className="bg-[#002DAC] py-8 text-center text-[16px] font-medium text-white">
                {t("footer.rights")}
            </footer>
        );
    }

    return (
        <footer className="bg-[#002DAC] py-12 text-white">
            <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-6 sm:grid-cols-2 md:grid-cols-5 xl:px-0">
                <div>
                    <img src={Logo} alt={t("header.logoAlt")} className="h-[48px]" />

                    <p className="mt-4 text-[14px] font-medium leading-6 text-white/90 md:text-[12px] md:leading-5">
                        {t("footer.about")}
                    </p>
                </div>

                <FooterColumn title={t("footer.product")} items={PRODUCT} />
                <FooterColumn title={t("footer.company")} items={COMPANY} />
                <FooterColumn title={t("footer.legal")} items={LEGAL} />

                <Newsletter />
            </div>

            <p className="mt-10 px-6 text-center text-[16px] font-medium">
                {t("footer.rights")}
            </p>
        </footer>
    );
}

function Newsletter() {
    const { t } = useTranslation("landing");
    const toast = useToast();
    const inputId = useId();
    const [email, setEmail] = useState("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        // No backend endpoint yet: acknowledge locally only.
        toast.success(t("footer.newsletter.thanks"));
        setEmail("");
    }

    return (
        <div>
            <h2 className="text-[16px] font-extrabold">{t("footer.newsletter.title")}</h2>

            <p className="mt-3 text-[14px] font-medium leading-5 text-white/90 md:text-[12px]">
                {t("footer.newsletter.description")}
            </p>

            <form
                onSubmit={handleSubmit}
                className="mt-4 flex min-h-[44px] overflow-hidden rounded-full bg-white/20 focus-within:outline focus-within:outline-2 focus-within:outline-[#C2FE47]"
            >
                <label htmlFor={inputId} className="sr-only">
                    {t("footer.newsletter.label")}
                </label>
                <input
                    id={inputId}
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("footer.newsletter.placeholder")}
                    className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-white outline-none placeholder:text-white/80"
                />

                <button
                    type="submit"
                    className={`min-w-[70px] rounded-full bg-[#C2FE47] px-4 text-[14px] font-semibold text-black ${FOCUS}`}
                >
                    {t("footer.newsletter.send")}
                </button>
            </form>
        </div>
    );
}

function FooterColumn({ title, items }: { title: string; items: FooterItem[] }) {
    const { t } = useTranslation("landing");

    return (
        <div>
            <h2 className="text-[20px] font-extrabold uppercase lg:text-[24px]">{title}</h2>

            <ul className="mt-4 space-y-1">
                {items.map((item) => {
                    const label = t(`footer.links.${item.key}`);
                    const cls = `inline-flex min-h-[44px] items-center text-[16px] font-medium transition hover:text-[#C2FE47] ${FOCUS}`;
                    return (
                        <li key={item.key}>
                            {item.to ? (
                                <Link to={item.to} className={cls}>
                                    {label}
                                </Link>
                            ) : item.href ? (
                                <a href={item.href} className={cls}>
                                    {label}
                                </a>
                            ) : (
                                <span
                                    title={t("footer.comingSoon")}
                                    className="inline-flex min-h-[44px] items-center text-[16px] font-medium text-white/70"
                                >
                                    {label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
