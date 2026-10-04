import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";

type ToastKind = "success" | "error";
type ToastItem = { id: number; kind: ToastKind; message: string };
type ToastApi = { success: (message: string) => void; error: (message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(0);

    const push = useCallback((kind: ToastKind, message: string) => {
        const id = ++nextId.current;
        setItems((list) => [...list, { id, kind, message }]);
        window.setTimeout(
            () => setItems((list) => list.filter((i) => i.id !== id)),
            kind === "error" ? 7000 : 4000
        );
    }, []);

    const api = useMemo<ToastApi>(
        () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
        [push]
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[120] flex flex-col items-end gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6">
                {items.map((item) => (
                    <div
                        key={item.id}
                        role={item.kind === "error" ? "alert" : "status"}
                        className={`pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
                            item.kind === "error" ? "bg-red-600" : "bg-ink"
                        }`}
                    >
                        {item.kind === "error" ? (
                            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        )}
                        <span>{item.message}</span>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastApi {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used inside ToastProvider");
    return ctx;
}
