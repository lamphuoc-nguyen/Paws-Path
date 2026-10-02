import { useTranslation } from "react-i18next";

import { SUPPORTED_LANGUAGES } from "../../i18n";

type Props = { tone?: "light" | "dark"; className?: string };

export default function LanguageSwitcher({ tone = "light", className = "" }: Props) {
    const { t, i18n } = useTranslation();
    const current = (i18n.resolvedLanguage ?? "en").split("-")[0];
    const dark = tone === "dark";

    return (
        <div
            role="group"
            aria-label={t("language")}
            className={`inline-flex rounded-full p-0.5 text-xs font-bold ${
                dark ? "bg-white/15" : "bg-brand/10"
            } ${className}`}
        >
            {SUPPORTED_LANGUAGES.map((lng) => {
                const active = current === lng;
                return (
                    <button
                        key={lng}
                        type="button"
                        lang={lng}
                        aria-pressed={active}
                        onClick={() => void i18n.changeLanguage(lng)}
                        className={`min-h-[32px] min-w-[44px] rounded-full px-3 uppercase transition ${
                            active
                                ? dark
                                    ? "bg-accent text-ink"
                                    : "bg-brand text-white"
                                : dark
                                  ? "text-white/80 hover:text-white"
                                  : "text-brand hover:bg-brand/10"
                        }`}
                    >
                        {lng}
                    </button>
                );
            })}
        </div>
    );
}
