import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import Logo from "../assets/LOGO.svg";
import LanguageSwitcher from "../components/ui/LanguageSwitcher";

export type ShellNavItem = {
    key: string;
    label: string;
    icon: ReactNode;
    /** Route to navigate to. Omit for in-page tabs and use `activeKey` + `onSelect`. */
    to?: string;
};

type AppShellProps = {
    items: ShellNavItem[];
    /** Required for tab-style navigation (items without `to`). */
    activeKey?: string;
    onSelect?: (key: string) => void;
    profileName: string;
    profileRole: string;
    onLogout: () => void;
    /** Optional page title shown in the mobile top bar. */
    title?: string;
    children: ReactNode;
};

const ITEM_BASE =
    "flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left font-display text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const ITEM_ACTIVE = "bg-white/15 text-white shadow-[inset_3px_0_0_#C2FE47]";
const ITEM_IDLE = "text-white/75 hover:bg-white/10 hover:text-white";

/**
 * Responsive dashboard shell shared by teacher, school and parent areas.
 * >= lg: fixed sidebar. < lg: top bar + slide-in drawer.
 */
export default function AppShell({
    items,
    activeKey,
    onSelect,
    profileName,
    profileRole,
    onLogout,
    title,
    children,
}: AppShellProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    const initial = profileName.trim().charAt(0).toUpperCase() || "U";

    const nav = (
        <nav aria-label={t("mainNavigation")} className="flex flex-col gap-1.5">
            {items.map((item) => {
                const content = (
                    <>
                        <span className="shrink-0 [&>svg]:h-5 [&>svg]:w-5" aria-hidden="true">
                            {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                    </>
                );
                if (item.to) {
                    return (
                        <NavLink
                            key={item.key}
                            to={item.to}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) => `${ITEM_BASE} ${isActive ? ITEM_ACTIVE : ITEM_IDLE}`}
                        >
                            {content}
                        </NavLink>
                    );
                }
                const active = item.key === activeKey;
                return (
                    <button
                        key={item.key}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                            onSelect?.(item.key);
                            setOpen(false);
                        }}
                        className={`${ITEM_BASE} ${active ? ITEM_ACTIVE : ITEM_IDLE}`}
                    >
                        {content}
                    </button>
                );
            })}
        </nav>
    );

    const footer = (
        <div className="mt-auto space-y-4 border-t border-white/10 pt-5">
            <LanguageSwitcher tone="dark" />
            <div className="flex items-center gap-3">
                <div
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#75D6FF] to-[#2667F2] font-display text-lg font-extrabold text-white"
                >
                    {initial}
                </div>
                <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{profileName}</p>
                    <p className="truncate text-xs text-white/70">{profileRole}</p>
                </div>
            </div>
            <button
                type="button"
                onClick={onLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/25 px-4 font-display text-sm font-semibold text-white transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t("logout")}
            </button>
        </div>
    );

    const panel = (
        <div className="scroll-dark scroll-slim flex h-full flex-col gap-8 overflow-y-auto px-5 py-6">
            <img src={Logo} alt={t("appName")} className="h-10 self-start object-contain" />
            {nav}
            {footer}
        </div>
    );

    return (
        <div className="min-h-screen bg-surface text-ink">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-ink"
            >
                {t("skipToContent")}
            </a>

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-ink text-white lg:block">{panel}</aside>

            {/* Mobile top bar */}
            <header className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-ink px-4 py-2.5 text-white lg:hidden">
                <button
                    type="button"
                    aria-label={t("openMenu")}
                    aria-expanded={open}
                    onClick={() => setOpen(true)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                    <Menu className="h-6 w-6" aria-hidden="true" />
                </button>
                <p className="min-w-0 flex-1 truncate text-center font-display text-base font-bold">{title ?? t("appName")}</p>
                <LanguageSwitcher tone="dark" />
            </header>

            {/* Mobile drawer */}
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
                    <div className="absolute inset-y-0 left-0 w-[85%] max-w-xs bg-ink text-white shadow-2xl">
                        <button
                            type="button"
                            aria-label={t("closeMenu")}
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            <X className="h-6 w-6" aria-hidden="true" />
                        </button>
                        {panel}
                    </div>
                </div>
            )}

            <main id="main" className="min-h-screen px-4 py-6 sm:px-6 lg:ml-72 lg:px-10 lg:py-10">
                <div className="mx-auto w-full max-w-7xl">{children}</div>
            </main>
        </div>
    );
}
