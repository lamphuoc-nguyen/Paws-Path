import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

export const SUPPORTED_LANGUAGES = ["en", "vi"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

// Every ./locales/<lng>/<namespace>.json is registered automatically,
// so each feature area owns its own namespace file.
const modules = import.meta.glob<{ default: Record<string, unknown> }>(
    "./locales/*/*.json",
    { eager: true }
);

const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, mod] of Object.entries(modules)) {
    const match = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/);
    if (!match) continue;
    const [, lng, ns] = match;
    (resources[lng] ??= {})[ns] = mod.default;
}

void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        supportedLngs: SUPPORTED_LANGUAGES,
        fallbackLng: "en",
        defaultNS: "common",
        ns: Object.keys(resources.en ?? { common: {} }),
        interpolation: { escapeValue: false },
        detection: {
            order: ["localStorage", "navigator"],
            lookupLocalStorage: "pawpaths_lang",
            caches: ["localStorage"],
        },
    });

function syncHtmlLang(lng: string) {
    document.documentElement.lang = lng.split("-")[0];
}
syncHtmlLang(i18n.language || "en");
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
