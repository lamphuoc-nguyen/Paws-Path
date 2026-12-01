import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import GameIconButton from "../HUD/skin/GameIconButton";
import { skinStyle } from "../HUD/skin/SkinFrame";
import "../transitions/sceneTransitions.css";

type ModalProps = {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    size?: "sm" | "md" | "lg" | "xl";
    /**
     * "dark": dark glass. "game": Kenney UI-pack window used by the in-game HUD.
     * "bare": no chrome; children draw their own frame and close button (title stays for AT).
     */
    tone?: "light" | "dark" | "game" | "bare";
};

const SIZES = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" };
const FOCUSABLE =
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const EXIT_MS = 165;

/** Accessible dialog: role=dialog, labelled, Esc/backdrop close, focus trap + restore, enter/exit motion. */
export default function Modal({ open, title, onClose, children, footer, size = "md", tone = "light" }: ModalProps) {
    const dark = tone === "dark";
    const game = tone === "game";
    const { t } = useTranslation();
    const titleId = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });

    // Keep the dialog mounted briefly on close so the backdrop & card animate out cleanly.
    const [rendered, setRendered] = useState(open);
    useEffect(() => {
        if (open) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setRendered(true);
            return;
        }
        const id = window.setTimeout(() => setRendered(false), EXIT_MS);
        return () => window.clearTimeout(id);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const panel = panelRef.current;
        const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
        (first ?? panel)?.focus();

        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onCloseRef.current();
                return;
            }
            if (event.key !== "Tab" || !panel) return;
            const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
            if (items.length === 0) return;
            const firstEl = items[0];
            const lastEl = items[items.length - 1];
            if (event.shiftKey && document.activeElement === firstEl) {
                event.preventDefault();
                lastEl.focus();
            } else if (!event.shiftKey && document.activeElement === lastEl) {
                event.preventDefault();
                firstEl.focus();
            }
        }
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = overflow;
            previouslyFocused?.focus?.();
        };
    }, [open]);

    if (!rendered) return null;

    const bgAnim = open ? "tr-modal-bg-in" : "tr-modal-bg-out pointer-events-none";
    const cardAnim = open ? "tr-modal-card-in" : "tr-modal-card-out";

    if (tone === "bare") {
        return createPortal(
            <div
                className={`pft-essential fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-2 backdrop-blur-sm sm:p-4 ${bgAnim}`}
                onMouseDown={(event) => {
                    if (open && event.target === event.currentTarget) onClose();
                }}
            >
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={titleId}
                    tabIndex={-1}
                    className={`relative flex max-h-[94dvh] w-full flex-col outline-none ${SIZES[size]} ${cardAnim}`}
                >
                    <h2 id={titleId} className="sr-only">
                        {title}
                    </h2>
                    {children}
                </div>
            </div>,
            document.body
        );
    }

    // Portal to <body> so a dialog opened from inside an overlay (e.g. pointer-events-none HUD)
    // still receives input and sits above everything else.
    if (game) {
        return createPortal(
            <div
                className={`pft-essential fixed inset-0 z-[100] flex items-end justify-center bg-ink/60 p-2 backdrop-blur-sm sm:items-center sm:p-4 ${bgAnim}`}
                onMouseDown={(event) => {
                    if (open && event.target === event.currentTarget) onClose();
                }}
            >
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={titleId}
                    tabIndex={-1}
                    className={`relative flex max-h-[92dvh] w-full flex-col text-[#2b2f45] outline-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)] ${SIZES[size]} ${cardAnim}`}
                    style={skinStyle("panel")}
                >
                    <div className="mb-1 flex min-h-[44px] items-center px-3" style={skinStyle("header")}>
                        <h2
                            id={titleId}
                            className="truncate pr-10 text-base font-extrabold uppercase tracking-wide text-[#0b2545]"
                        >
                            {title}
                        </h2>
                    </div>
                    <GameIconButton label={t("close")} sprite="close" size={44} onClick={onClose} className="absolute -right-3 -top-3" />
                    <div className="overflow-y-auto px-3 py-3">{children}</div>
                    {footer && (
                        <div className="flex flex-col-reverse gap-2 px-3 pb-2 pt-1 sm:flex-row sm:justify-end">{footer}</div>
                    )}
                </div>
            </div>,
            document.body
        );
    }

    return createPortal(
        <div
            className={`pft-essential fixed inset-0 z-[100] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-4 ${bgAnim}`}
            onMouseDown={(event) => {
                if (open && event.target === event.currentTarget) onClose();
            }}
        >
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl shadow-2xl outline-none sm:rounded-3xl ${SIZES[size]} ${cardAnim} ${
                    dark ? "border border-white/10 bg-slate-900 text-white" : "bg-white"
                }`}
            >
                <div className={`flex items-center justify-between gap-4 border-b px-6 py-4 ${dark ? "border-white/10" : "border-slate-100"}`}>
                    <h2 id={titleId} className={`text-lg font-extrabold ${dark ? "text-white" : "text-ink"}`}>
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("close")}
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition ${dark ? "text-slate-300 hover:bg-white/10" : "text-muted hover:bg-slate-100"}`}
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
                <div className="overflow-y-auto px-6 py-5">{children}</div>
                {footer && (
                    <div className={`flex flex-col-reverse gap-3 border-t px-6 py-4 sm:flex-row sm:justify-end ${dark ? "border-white/10" : "border-slate-100"}`}>
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
